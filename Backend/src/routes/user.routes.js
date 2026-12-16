import { Router } from "express";
import { 
    loginUser, 
    logoutUser, 
    refreshingAccessToken, 
    registerUser, 
    userActivity,
    getCurrentUser,
    getUserProfile,
    updateProfile,
    changePassword,
    deleteAccount,
    toggleFollow,
    getFollowers,
    getFollowing
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import verifyJWT from "../middlewares/auth.middleware.js";

const router=Router();

router.route("/register").post(upload.fields([{ name: "avatarImage", maxCount: 1 }]), registerUser)
router.route("/login").post(loginUser)
router.route("/logout").post(verifyJWT, logoutUser)
router.route("/refresh-token").post(refreshingAccessToken)

router.route("/me").get(verifyJWT, getCurrentUser);
router.route("/update-profile").patch(verifyJWT, upload.single("avatarImage"), updateProfile);
router.route("/change-password").patch(verifyJWT, changePassword);
router.route("/delete-account").delete(verifyJWT, deleteAccount);

router.route("/:id/activity").get(userActivity);
router.route("/:id/profile").get(getUserProfile);
router.route("/:id/follow").post(verifyJWT,toggleFollow);
router.route("/:id/followers").get(getFollowers);
router.route("/:id/following").get(getFollowing);

export default router;