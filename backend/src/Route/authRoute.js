import express from "express"
import { auth } from "../middleware/authMiddleware.js"
import { getUserByName, addNewUser, loginUser, logoutUser } from "../Controller/userController.js"
import { validateUsername, validatePassword, validateEmail } from "../validations/userValidation.js"
import { loginRateLimiter } from "../middleware/rateLimiter.js";
import { registrationGuard } from "../middleware/registrationMiddleware.js";
import { ENV } from "../utils/env.js";

const route = express.Router()

route.get("/registration-status", (req, res) => {
    res.status(200).json({
        data: { registrationAllowed: ENV.ALLOW_REGISTRATION === "true" }
    });
});
route.get("/users", auth, getUserByName)
route.post("/register", registrationGuard, validateUsername, validateEmail, validatePassword, addNewUser)
route.post("/login", loginRateLimiter, validateUsername, validatePassword, loginUser)
route.post("/logout", logoutUser)
route.get("/check", auth, (req, res) => res.status(200).json(req.user));

export default route