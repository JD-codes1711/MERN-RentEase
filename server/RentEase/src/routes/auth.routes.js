const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middleware/auth.middleware");
const { registerValidator, loginValidator } = require("../middleware/validator.middleware");

// router.post("/register", registerValidator, authController.registerUser);
// router.post("/login", loginValidator, authController.loginUser);
router.post("/register", authController.registerUser);
router.post("/login", authController.loginUser);
router.post("/logout", authController.logoutUser);
router.get("/me", authMiddleware.authUser, authController.getCurrentUser);

module.exports = router;
