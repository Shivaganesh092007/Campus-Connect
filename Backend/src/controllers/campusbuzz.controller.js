import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { CampusBuzz } from "../models/campusbuzz.model.js";
import { isNonEmptyString, parsePagination } from "../utils/requestHelpers.js";

export const createPost = asyncHandler(async (req, res) => {
    const { text } = req.body || {};

    if (!isNonEmptyString(text)) {
        throw new ApiError(400, "Post text is required");
    }

    const trimmedText = text.trim();
    if (trimmedText.length > 500) {
        throw new ApiError(400, "Post text cannot exceed 500 characters");
    }

    const post = await CampusBuzz.create({
        text: trimmedText,
        postedBy: req.user._id,
    });

    const createdPost = await CampusBuzz.aggregate([
        {
            $match: {
                _id: post._id
            }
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
    ]);

    return res
        .status(201)
        .json(new ApiResponse(201, createdPost[0], "Posted successfully"));
});

export const updatePost = asyncHandler(async (req,res)=>{
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid post id");
    }

    const { text } = req.body || {};

    if (!isNonEmptyString(text)) {
        throw new ApiError(400, "Post text is required");
    }

    const trimmedText = text.trim();
    if (trimmedText.length > 500) {
        throw new ApiError(400, "Post text cannot exceed 500 characters");
    }

    const post = await CampusBuzz.findById(req.params.id);

    if (!post) {
        throw new ApiError(404, "Post does not exist");
    }

    if(post.postedBy.toString() !== req.user?._id.toString()){
        throw new ApiError(403, "Unauthorised access");
    }

    await CampusBuzz.findByIdAndUpdate(
        req.params.id,
        {
            $set: {
                text: trimmedText
            }
        },
        {
            new: true,
        }
    );

    const updatedPost = await CampusBuzz.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.params.id)
            }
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
    ]);

    return res
        .status(200)
        .json(new ApiResponse(200, updatedPost[0], "Post updated successfully"));
})

export const getAllPosts = asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);

    const posts = await CampusBuzz.aggregate([
        {
            $sort: { createdAt: -1 }
        },
        {
            $skip: skip
        },
        {
            $limit: limit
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
    ]);
    
    const totalPosts = await CampusBuzz.countDocuments();//total no. of docs in database

    return res
        .status(200)
        .json(new ApiResponse(200, {
            count: posts.length,
            total: totalPosts,
            currentPage: page,
            totalPages: Math.ceil(totalPosts / limit),
            data: posts
        }, "Posts fetched successfully"));
});

export const getPostById = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid post id");
    }

    const post = await CampusBuzz.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.params.id)
            }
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
    ]);

    if (!post || post.length === 0) {
        throw new ApiError(404, "Post does not exist");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, post[0], "Post fetched successfully"));
});

export const toggleLike = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid post id");
    }
    const userId = req.user._id;

    const post = await CampusBuzz.findById(id);
    if (!post) {
        throw new ApiError(404, "Post does not exist");
    }

    const alreadyLiked = post.likes.some((uid) => uid.equals(userId));
    const updateQuery = alreadyLiked
        ? { $pull: { likes: userId } }
        : { $addToSet: { likes: userId } };

    const updatedPost = await CampusBuzz.findByIdAndUpdate(id, updateQuery, { new: true });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { likeCount: updatedPost.likes.length, liked: !alreadyLiked },
                "Like toggled"
            )
        );
});

export const deletePost = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid post id");
    }

    const post = await CampusBuzz.findById(req.params.id);

    if (!post) {
        throw new ApiError(404, "Post does not exist");
    }

    if (post.postedBy.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Unauthorised access");
    }

    await CampusBuzz.findByIdAndDelete(post._id);

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Post deleted successfully"));
});