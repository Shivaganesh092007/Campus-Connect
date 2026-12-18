import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
    deleteFileOnCloudinary,
    getCloudinaryPublicIdFromUrl,
    getCloudinaryResourceTypeFromUrl,
    uploadOnCloudinary
} from "../utils/cloudinary.js";
import jwt from "jsonwebtoken"
import { cleanupLocalFile, isNonEmptyString, parsePagination } from "../utils/requestHelpers.js";
import { Question } from "../models/question.model.js";
import { Answer } from "../models/answer.model.js";
import { Document } from "../models/document.model.js";
import { CampusBuzz } from "../models/campusbuzz.model.js";
import { Follow } from "../models/follow.model.js";

import mongoose from "mongoose";


const ALLOWED_BRANCHES = User.schema.path("branch").enumValues;

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/"
};

const generateAccessAndRefreshTokens = async(userId) =>{
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return {accessToken, refreshToken};
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating refresh and access token")
    }
}

export const registerUser=asyncHandler( async (req,res)=>{
    const {username, email, fullName, password, branch}=req.body || {};

    let avatarImageLocalPath=null;
    if (req.files && Array.isArray(req.files.avatarImage) && req.files.avatarImage.length > 0) {
        avatarImageLocalPath = req.files.avatarImage[0].path;
    }

    if ([username, email, fullName, password, branch].some(field => !isNonEmptyString(field))) {
        cleanupLocalFile(avatarImageLocalPath);
        throw new ApiError(400, "All fields required");
    }

    const normalizedBranch = branch.trim();
    if (!ALLOWED_BRANCHES.includes(normalizedBranch)) {
        cleanupLocalFile(avatarImageLocalPath);
        throw new ApiError(400, `Invalid branch. Must be one of: ${ALLOWED_BRANCHES.join(", ")}`);
    }
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedUsername = username.toLowerCase().trim();

    const existedUser=await User.findOne({
        $or: [{email: email.toLowerCase().trim()},{username: username.toLowerCase().trim()}],
    });

    if(existedUser) {
        cleanupLocalFile(avatarImageLocalPath);
        throw new ApiError(409, "User with similar email or username already exists");
    }

    let avatarImage=null;
    if(avatarImageLocalPath) {
        avatarImage=await uploadOnCloudinary(avatarImageLocalPath);
        if (!avatarImage) {
            throw new ApiError(500, "Failed to upload avatar image");
        }
    }

    let user;
    try {
        user = await User.create({
            username: normalizedUsername,
            email: normalizedEmail,
            fullName: fullName.trim(),
            password,
            branch: normalizedBranch,
            avatarImage: avatarImage?.url || "",
        });
    } catch (error) {
        if (avatarImage?.public_id) {
            await deleteFileOnCloudinary(avatarImage.public_id, "image");
        }
        throw error;
    }

    const createdUser=await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createdUser) {
        if (avatarImage?.public_id) {
            await deleteFileOnCloudinary(avatarImage.public_id, "image");
        }
        throw new ApiError(500, "Something went wrong");
    }

    return res.status(201).json(
        new ApiResponse(201, createdUser, "User registered successfully")
    )
});

export const loginUser=asyncHandler( async (req,res)=>{
    const {username, password, email} = req.body || {}

    if (!isNonEmptyString(password) || (!isNonEmptyString(username) && !isNonEmptyString(email))) {
        throw new ApiError(400, "Username or email, and password are required");
    }

    const orConditions = [];
    if (isNonEmptyString(username)) orConditions.push({ username: username.trim().toLowerCase() });
    if (isNonEmptyString(email)) orConditions.push({ email: email.trim().toLowerCase() });

    const user=await User.findOne({
        $or: orConditions,
    }).select("+password");

    if(!user){
        throw new ApiError(404, "User does not exist");
    }

    const isValidPassword = await user.isPasswordCorrect(password);

    if(!isValidPassword) {
        throw new ApiError(401, "Wrong password");
    }
    
    const {accessToken, refreshToken} = await generateAccessAndRefreshTokens(user._id)

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    return res.status(200)
    .cookie("accessToken",accessToken,cookieOptions)
    .cookie("refreshToken",refreshToken,cookieOptions)
    .json(
        new ApiResponse(
            200,
            {
                user: loggedInUser,accessToken,refreshToken
            },
            "User logged In Successfully"
        )
    )
})

export const logoutUser=asyncHandler( async (req,res)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset:{
                refreshToken: 1
            }
        },
        {
            new: true
        }
    );

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, {}, "User logged out successfully"));
})

export const refreshingAccessToken=asyncHandler(async (req,res)=>{
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!isNonEmptyString(incomingRefreshToken)) {
        throw new ApiError(401, "Unauthorized request");
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );
    
        const user = await User.findById(decodedToken?._id).select("+refreshToken");
    
        if (!user) {
            throw new ApiError(401, "Invalid refresh token");
        }
    
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired or used");
        }

        // Token generation logic...
        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

        return res
            .status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json(
                new ApiResponse(
                    200, 
                    { accessToken, refreshToken: refreshToken }, 
                    "Access token refreshed successfully"
                )
            );
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token");  
    }
})

export const userActivity = asyncHandler( async(req,res) => {
    const userId = req.params.id
    if (!mongoose.isValidObjectId(userId)) {
        throw new ApiError(400, "Invalid user id");
    }

    const user = await User.findById(userId);
    if (!user) throw new ApiError(404, "User does not exist");

    const { page: questionsPage, limit: questionsLimit, skip: questionsSkip } = parsePagination(req.query.questionsPage, req.query.questionsLimit);
    const { page: answersPage, limit: answersLimit, skip: answersSkip } = parsePagination(req.query.answersPage, req.query.answersLimit);
    const { page: documentsPage, limit: documentsLimit, skip: documentsSkip } = parsePagination(req.query.documentsPage, req.query.documentsLimit);
    const { page: postsPage, limit: postsLimit, skip: postsSkip } = parsePagination(req.query.postsPage, req.query.postsLimit);

    const [
        userQuestions,
        userAnswers,
        userDocuments,
        userPosts,
        totalQuestions,
        totalAnswers,
        totalDocuments,
        totalPosts
    ] = await Promise.all([
        Question.aggregate([
            {
                $match: {
                    askedBy: new mongoose.Types.ObjectId(userId)
                }
            },
            {
                $sort: {createdAt: -1}
            },
            {
                $skip: questionsSkip
            },
            {
                $limit: questionsLimit
            },
            {
                $lookup: {
                    from: "users",
                    localField: "askedBy",
                    foreignField: "_id",
                    as: "askedBy",
                    pipeline: [
                        {
                            $project: {
                                username: 1,
                                fullName: 1,
                                avatarImage: 1
                            }
                        }
                    ]
                }
            },
            {
                $addFields: {
                    askedBy: { $first: "$askedBy" }
                }
            }
        ]),
        Answer.aggregate([
            {
                $match: {
                    answeredBy: new mongoose.Types.ObjectId(userId)
                }
            },
            {
                $sort: {createdAt: -1}
            },
            {
                $skip: answersSkip
            },
            {
                $limit: answersLimit
            },
            {
                $lookup: {
                    from: "users",
                    localField: "answeredBy",
                    foreignField: "_id",
                    as: "answeredBy",
                    pipeline: [
                        {
                            $project: {
                                username: 1,
                                fullName: 1,
                                avatarImage: 1
                            }
                        }
                    ]
                }
            },
            {
                $addFields: {
                    answeredBy: { $first: "$answeredBy" }
                }
            }
        ]),
        Document.aggregate([
            {
                $match: {
                    uploadedBy: new mongoose.Types.ObjectId(userId)
                }
            },
            {
                $sort: {createdAt: -1}
            },
            {
                $skip: documentsSkip
            },
            {
                $limit: documentsLimit
            },
            {
                $lookup: {
                    from: "users",
                    localField: "uploadedBy",
                    foreignField: "_id",
                    as: "uploadedBy",
                    pipeline: [
                        {
                            $project: {
                                username: 1,
                                fullName: 1,
                                avatarImage: 1
                            }
                        }
                    ]
                }
            },
            {
                $addFields: {
                    uploadedBy: { $first: "$uploadedBy" }
                }
            }
        ]),
        CampusBuzz.aggregate([
            {
                $match: {
                    postedBy: new mongoose.Types.ObjectId(userId)
                }
            },
            {
                $sort: {createdAt: -1}
            },
            {
                $skip: postsSkip
            },
            {
                $limit: postsLimit
            },
            {
                $lookup: {
                    from: "users",
                    localField: "postedBy",
                    foreignField: "_id",
                    as: "postedBy",
                    pipeline: [
                        {
                            $project: {
                                username: 1,
                                fullName: 1,
                                avatarImage: 1
                            }
                        }
                    ]
                }
            },
            {
                $addFields: {
                    postedBy: { $first: "$postedBy" }
                }
            }
        ]),
        Question.countDocuments({ askedBy: userId }),
        Answer.countDocuments({ answeredBy: userId }),
        Document.countDocuments({ uploadedBy: userId }),
        CampusBuzz.countDocuments({ postedBy: userId })
    ]);

    return res.status(200).json(
        new ApiResponse(200, {
            questions: { count: userQuestions.length, total: totalQuestions, currentPage: questionsPage, totalPages: Math.ceil(totalQuestions / questionsLimit), data: userQuestions },
            answers: { count: userAnswers.length, total: totalAnswers, currentPage: answersPage, totalPages: Math.ceil(totalAnswers / answersLimit), data: userAnswers },
            documents: { count: userDocuments.length, total: totalDocuments, currentPage: documentsPage, totalPages: Math.ceil(totalDocuments / documentsLimit), data: userDocuments },
            posts: { count: userPosts.length, total: totalPosts, currentPage: postsPage, totalPages: Math.ceil(totalPosts / postsLimit), data: userPosts }
        }, "User activity retrieved successfully")
    );
})

export const toggleFollow = asyncHandler(async (req,res)=>{
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid user id");
    }
    const userId = req.user._id;
    const user = req.params.id;
    const targetUser = await User.findById(user);
    if(!targetUser){
        throw new ApiError(404,"Target user does not exists!");
    }
    if(targetUser._id.equals(userId)){
        throw new ApiError(400,"self follow is not allowed")
    }

    const deleted = await Follow.findOneAndDelete({ follower: userId, following: targetUser._id });
    if (deleted) {
        return res.status(200).json(
            new ApiResponse(200, {
                isFollowing: false
            })
        );
    }

    try {
        await Follow.create({
            follower: userId,
            following: targetUser._id
        });
    } catch (err) {
        if (err.code !== 11000) throw err;
    }

    return res.status(201).json(
        new ApiResponse(201, {
            isFollowing: true
        })
    );
})

export const getFollowers = asyncHandler(async (req,res)=>{
    const userId = req.params.id;
    if (!mongoose.isValidObjectId(userId)) throw new ApiError(400, "Invalid user id");
    const user = await User.findById(userId);
    if (!user) throw new ApiError(404, "User does not exist");

    const total = await Follow.countDocuments({following: userId})
    const { page: followsPage, limit: followsLimit, skip: followsSkip } = parsePagination(req.query.followsPage, req.query.followsLimit);

    const follower = await Follow.aggregate([
        {
            $match: {
                following: new mongoose.Types.ObjectId(userId)
            }
        },
        {
            $sort: { createdAt: -1 }
        },
        {
            $skip: followsSkip
        },
        {
            $limit: followsLimit
        },
        {
            $lookup: {
                from: "users",
                localField: "follower",
                foreignField: "_id",
                as: "follower",
                pipeline: [
                    {
                        $project: {
                            username: 1,
                            fullName: 1,
                            avatarImage: 1
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                follower: { $first: "$follower" }
            }
        }
    ])

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                count: follower.length,
                total,
                currentPage: followsPage,
                totalPages: Math.ceil(total / followsLimit),
                data: follower
            },
            "Followers fetched successfully"
        )
    )
})

export const getFollowing = asyncHandler(async (req,res)=>{
    const userId = req.params.id;
    if (!mongoose.isValidObjectId(userId)) throw new ApiError(400, "Invalid user id");
    const user = await User.findById(userId);
    if (!user) throw new ApiError(404, "User does not exist");

    const total = await Follow.countDocuments({follower: userId})
    const { page: followsPage, limit: followsLimit, skip: followsSkip } = parsePagination(req.query.followsPage, req.query.followsLimit);

    const following = await Follow.aggregate([
        {
            $match: {
                follower: new mongoose.Types.ObjectId(userId)
            }
        },
        {
            $sort: { createdAt: -1 }
        },
        {
            $skip: followsSkip
        },
        {
            $limit: followsLimit
        },
        {
            $lookup: {
                from: "users",
                localField: "following",
                foreignField: "_id",
                as: "following",
                pipeline: [
                    {
                        $project: {
                            username: 1,
                            fullName: 1,
                            avatarImage: 1
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                following: { $first: "$following" }
            }
        }
    ])

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                count: following.length,
                total,
                currentPage: followsPage,
                totalPages: Math.ceil(total / followsLimit),
                data: following
            },
            "Following fetched successfully"
        )
    )
})

export const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

export const getUserProfile = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid user id");
    }
    const user = await User.findById(id).select("-password -refreshToken");

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    const [totalQuestions, totalAnswers, totalDocuments, totalPosts, totalFollowers, totalFollowing] = await Promise.all([
        Question.countDocuments({ askedBy: id }),
        Answer.countDocuments({ answeredBy: id }),
        Document.countDocuments({ uploadedBy: id }),
        CampusBuzz.countDocuments({ postedBy: id }),
        Follow.countDocuments({ following: id }),
        Follow.countDocuments({ follower: id }) 
    ]);

    return res.status(200).json(
        new ApiResponse(200, {
            user,
            stats: {
                totalQuestions,
                totalAnswers,
                totalDocuments,
                totalPosts,
                totalFollowers,
                totalFollowing
            }
        }, "User profile fetched successfully")
    );
});

export const updateProfile = asyncHandler(async (req, res) => {
    const { fullName, branch } = req.body || {};

    const avatarImageLocalPath = req.file?.path || null;

    if (!isNonEmptyString(fullName) && !isNonEmptyString(branch) && !avatarImageLocalPath) {
        throw new ApiError(400, "At least one field is required to update");
    }

    const updateFields = {};
    if (isNonEmptyString(fullName)) updateFields.fullName = fullName.trim();
    if (isNonEmptyString(branch)) {
        const normalizedBranch = branch.trim();
        if (!ALLOWED_BRANCHES.includes(normalizedBranch)) {
            cleanupLocalFile(avatarImageLocalPath);
            throw new ApiError(400, `Invalid branch. Must be one of: ${ALLOWED_BRANCHES.join(", ")}`);
        }
        updateFields.branch = normalizedBranch;
    }

    let oldAvatarUrl = null;
    let newAvatar = null;
    if (avatarImageLocalPath) {
        const oldUser = await User.findById(req.user._id);
        oldAvatarUrl = oldUser?.avatarImage || null;

        newAvatar = await uploadOnCloudinary(avatarImageLocalPath);
        if (!newAvatar) {
            throw new ApiError(500, "Failed to upload avatar image");
        }
        updateFields.avatarImage = newAvatar.url;
    }

    let updatedUser;
    try {
        updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateFields },
            { new: true }
        ).select("-password -refreshToken");
    } catch (error) {
        if (newAvatar?.public_id) {
            await deleteFileOnCloudinary(newAvatar.public_id, "image");
        }
        throw error;
    }

    if (oldAvatarUrl && newAvatar) {
        const oldPublicId = getCloudinaryPublicIdFromUrl(oldAvatarUrl);
        if (oldPublicId) {
            await deleteFileOnCloudinary(oldPublicId, getCloudinaryResourceTypeFromUrl(oldAvatarUrl));
        }
    }

    return res.status(200).json(
        new ApiResponse(200, updatedUser, "Profile updated successfully")
    );
});

export const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body || {};

    if (!isNonEmptyString(oldPassword) || !isNonEmptyString(newPassword)) {
        throw new ApiError(400, "Old password and new password are required");
    }

    if (oldPassword === newPassword) {
        throw new ApiError(400, "New password must be different from the old password");
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    const isOldPasswordCorrect = await user.isPasswordCorrect(oldPassword);

    if (!isOldPasswordCorrect) {
        throw new ApiError(401, "Incorrect old password");
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json(
        new ApiResponse(200, {}, "Password changed successfully")
    );
});

export const deleteAccount = asyncHandler(async (req, res) => {
    const { password } = req.body || {};

    if (!isNonEmptyString(password)) {
        throw new ApiError(400, "Password is required to delete account");
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if (!isPasswordCorrect) {
        throw new ApiError(401, "Incorrect password");
    }

    // Delete avatar from Cloudinary if it exists
    if (user.avatarImage) {
        const publicId = getCloudinaryPublicIdFromUrl(user.avatarImage);
        if (publicId) {
            await deleteFileOnCloudinary(publicId, getCloudinaryResourceTypeFromUrl(user.avatarImage));
        }
    }

    // Delete all documents uploaded by this user from Cloudinary + DB
    const userDocuments = await Document.find({ uploadedBy: req.user._id });
    await Promise.all(
        userDocuments.map((doc) =>
            deleteFileOnCloudinary(doc.filePublicId, getCloudinaryResourceTypeFromUrl(doc.fileUrl))
        )
    );

    const userQuestionIds = await Question.find({ askedBy: req.user._id }).distinct("_id");

    // Delete all content owned by this user
    await Promise.all([
        Answer.deleteMany({
            $or: [{ answeredBy: req.user._id }, { question: { $in: userQuestionIds } }]
        }),
        Question.deleteMany({ askedBy: req.user._id }),
        Document.deleteMany({ uploadedBy: req.user._id }),
        CampusBuzz.deleteMany({ postedBy: req.user._id }),
        Follow.deleteMany({
            $or: [{ follower: req.user._id }, { following: req.user._id }]
        }),
        Question.updateMany({ upvotes: req.user._id }, { $pull: { upvotes: req.user._id } }),
        Answer.updateMany({ upvotes: req.user._id }, { $pull: { upvotes: req.user._id } }),
        CampusBuzz.updateMany({ likes: req.user._id }, { $pull: { likes: req.user._id } }),
    ]);

    await User.findByIdAndDelete(req.user._id);

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, {}, "Account deleted successfully"));
});