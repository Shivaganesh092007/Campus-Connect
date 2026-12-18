import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Question } from "../models/question.model.js";
import { Answer } from "../models/answer.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { isNonEmptyString, parsePagination } from "../utils/requestHelpers.js";

const ALLOWED_BRANCHES = Question.schema.path("branch").enumValues;

export const createQuestion=asyncHandler(async(req,res)=>{
    const {title, description, branch, topic}=req.body || {};

    if([title, description, branch, topic].some((field)=>!isNonEmptyString(field))){
        throw new ApiError(400, "All fields required");
    }

    const normalizedBranch = branch.trim();
    if (!ALLOWED_BRANCHES.includes(normalizedBranch)) {
        throw new ApiError(400, `Invalid branch. Must be one of: ${ALLOWED_BRANCHES.join(", ")}`);
    }

    const question=await Question.create({
        title: title.trim(),
        description: description.trim(),
        branch: normalizedBranch,
        topic: topic.trim(),
        askedBy: req.user._id,
    })

    const createdQuestion = await Question.aggregate([
        {
            $match: {
                _id: question._id
            }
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
    ]);

    if (!createdQuestion || createdQuestion.length === 0) {
        throw new ApiError(500, "Something went wrong while posting the question");
    }

    return res
        .status(201)
        .json(
            new ApiResponse(201,createdQuestion[0],"Question posted successfully")
        )
})

export const updateQuestion = asyncHandler(async (req,res)=>{
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid question id");
    }

    const { title, description, branch, topic } = req.body || {};

    if([title, description, branch, topic].some((field)=>!isNonEmptyString(field))){
        throw new ApiError(400, "All fields required");
    }

    const normalizedBranch = branch.trim();
    if (!ALLOWED_BRANCHES.includes(normalizedBranch)) {
        throw new ApiError(400, `Invalid branch. Must be one of: ${ALLOWED_BRANCHES.join(", ")}`);
    }

    const question = await Question.findById(id);

    if (!question) {
        throw new ApiError(404, "Question does not exist");
    }

    if (question.askedBy.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You do not have permission to edit this question");
    }

    await Question.findByIdAndUpdate(
        id,
        {
            $set:{
                title: title.trim(),
                description: description.trim(),
                branch: normalizedBranch,
                topic: topic.trim()
            }
        },
        {
            new: true,
        }
    )

    const updatedQuestion = await Question.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(id)
            }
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
    ]);

    return res
        .status(200)
        .json(new ApiResponse(200, updatedQuestion[0], "Question updated successfully"));
})

export const getAllQuestions = asyncHandler(async (req, res) => {
    const { search, branch, topic, status } = req.query;

    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);

    const filter = {};
    if (isNonEmptyString(branch)) filter.branch = branch.trim();
    if (isNonEmptyString(topic)) filter.topic = topic.trim();
    if (isNonEmptyString(status)) filter.status = status.trim();
    if (isNonEmptyString(search)) {
        const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.title = { $regex: escapedSearch, $options: 'i' };
    }

    const questions = await Question.aggregate([
        {
            $match: filter
        },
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
    ]);

    const totalQuestions = await Question.countDocuments(filter);

    return res.status(200).json(
        new ApiResponse(200, {
            count: questions.length,
            total: totalQuestions,
            currentPage: page,
            totalPages: Math.ceil(totalQuestions / limit),
            data: questions
        }, "Questions fetched successfully")
    );
});

export const getQuestionById = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid question id");
    }

    const question = await Question.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.params.id)
            }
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
    ]);

    if (!question || question.length === 0) {
        throw new ApiError(404, "Question does not exist");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, question[0], "Question fetched successfully"));
});

export const toggleQuestionUpvote = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid question id");
    }
    const userId = req.user._id;

    const question = await Question.findById(id);
    if (!question) {
        throw new ApiError(404, "Question does not exist");
    }

    const alreadyUpvoted = question.upvotes.some((uid) => uid.equals(userId));
    const updateQuery = alreadyUpvoted
        ? { $pull: { upvotes: userId } }
        : { $addToSet: { upvotes: userId } };

    const updatedQuestion = await Question.findByIdAndUpdate(
        id,
        updateQuery, 
        { new: true }
    );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { upvoteCount: updatedQuestion.upvotes.length, upvoted: !alreadyUpvoted },
                "Upvote toggled"
            )
        );
});

export const markQuestionSolved = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid question id");
    }

    const question = await Question.findById(req.params.id);

    if (!question) {
        throw new ApiError(404, "Question does not exist");
    }

    if (question.askedBy.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Only the person who asked can mark this solved");
    }

    question.status = question.status === "Solved" ? "Unsolved" : "Solved";
    await question.save();

    return res
        .status(200)
        .json(new ApiResponse(200, question, `Marked as ${question.status}`));
});

export const deleteQuestion = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid question id");
    }

    const question = await Question.findById(id);

    if (!question) {
        throw new ApiError(404, "Question does not exist");
    }

    if (question.askedBy.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Unauthorised access");
    }

    await Promise.all([
        Answer.deleteMany({ question: question._id }),
        Question.findByIdAndDelete(question._id),
    ]);

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Question deleted successfully"));
});