import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js"
import {
    deleteFileOnCloudinary,
    getCloudinaryResourceTypeFromUrl,
    uploadOnCloudinary
} from "../utils/cloudinary.js";
import { Document } from "../models/document.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { cleanupLocalFile, isNonEmptyString, parsePagination } from "../utils/requestHelpers.js";

const ALLOWED_BRANCHES = Document.schema.path("branch").enumValues;

export const uploadDocument = asyncHandler(async (req,res)=>{
    const {title, courseCode, branch} = req.body || {};
    const uploadedFilePath = req.file?.path;

    if([title,courseCode,branch].some((field)=>!isNonEmptyString(field))) {
        cleanupLocalFile(uploadedFilePath);
        throw new ApiError(400, "All fields required");
    }

    const normalizedBranch = branch.trim();
    if (!ALLOWED_BRANCHES.includes(normalizedBranch)) {
        cleanupLocalFile(uploadedFilePath);
        throw new ApiError(400, `Invalid branch. Must be one of: ${ALLOWED_BRANCHES.join(", ")}`);
    }

    if(!uploadedFilePath){
        throw new ApiError(400, "No file found");
    }

    const uploadFile=await uploadOnCloudinary(uploadedFilePath);

    if (!uploadFile) {
        throw new ApiError(500, "Failed to upload file to Cloudinary");
    }

    let document;
    try {
        document = await Document.create({
            title: title.trim(),
            courseCode: courseCode.trim(),
            branch: normalizedBranch,
            fileUrl: uploadFile.url,
            filePublicId: uploadFile.public_id,
            uploadedBy: req.user._id,
        });
    } catch (error) {
        await deleteFileOnCloudinary(
            uploadFile.public_id,
            getCloudinaryResourceTypeFromUrl(uploadFile.url)
        );
        throw error;
    }

    const uploadedFile = await Document.aggregate([
        {
            $match: {
                _id: document._id
            }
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
    ]);

    if(!uploadedFile || uploadedFile.length === 0){
        throw new ApiError(500, "something went wrong while uploading");
    }

    return res
        .status(201)
        .json(
            new ApiResponse(201,uploadedFile[0],"file uploaded successfully")
        )
});

export const getAllDocuments = asyncHandler(async(req,res)=>{
    const { search, branch, courseCode } = req.query; //search :- what user searched for

    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);

    //Initializing an empty filter object
    const filter = {};

    if (isNonEmptyString(branch)) {
      filter.branch = branch.trim();
    }

    if (isNonEmptyString(courseCode)) {
      filter.courseCode = courseCode.trim().toUpperCase();
    }

    if (isNonEmptyString(search)) {
        //regex for partial, case-insensitive matching on the title
        const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.title = { $regex: escapedSearch, $options: 'i' };
    }

    const documents = await Document.aggregate([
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
    ]);

    const totalDocuments = await Document.countDocuments(filter);

    return res.status(200).json(
        new ApiResponse(200, {
            count: documents.length,
            total: totalDocuments,
            currentPage: page,
            totalPages: Math.ceil(totalDocuments / limit),
            data: documents,
        }, "Data fetched successfully")
    );
})

export const getDocumentById = asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid document id");
    }

    const document = await Document.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.params.id)
            }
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
    ]);

    if (!document || document.length === 0) {
        throw new ApiError(404, "Document does not exist");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, document[0], "Document fetched successfully"));
});

export const deleteDocument = asyncHandler(async(req,res)=>{
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new ApiError(400, "Invalid document id");
    }

    const document=await Document.findById(req.params.id);
    if(!document){
        throw new ApiError(404, "Document does not exist");
    }

    if(document.uploadedBy.toString()!==req.user._id.toString()){
        throw new ApiError(403, "Unauthorised access");
    }

    const resourceType = getCloudinaryResourceTypeFromUrl(document.fileUrl);
    const result = await deleteFileOnCloudinary(document.filePublicId, resourceType);// deletion on cloudinary

    if (!result) {
        console.warn(`Cloudinary deletion may have failed for publicId: ${document.filePublicId}`);
    }

    await Document.findByIdAndDelete(document._id); // deletion on MongoDB

    return res
        .status(200)
        .json(
            new ApiResponse(200,{},"File deleted successfully")
        )
})