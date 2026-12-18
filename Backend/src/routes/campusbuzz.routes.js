import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import {
    createPost,
    updatePost,
    getAllPosts,
    getPostById,
    toggleLike,
    deletePost,
} from "../controllers/campusbuzz.controller.js";

const router = Router();

router.route("/").post(verifyJWT, createPost).get(getAllPosts);
router.route("/:id").get(getPostById).patch(verifyJWT, updatePost).delete(verifyJWT, deletePost);
router.route("/:id/like").post(verifyJWT, toggleLike);

export default router;