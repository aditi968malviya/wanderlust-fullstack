const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const usersController = require("../controllers/users.js");

// ── Sign Up ──────────────────────────────────────────────────────────────────
router
    .route("/signup")
    .get(usersController.renderSignup)
    .post(wrapAsync(usersController.signup));

// ── Login ────────────────────────────────────────────────────────────────────
router
    .route("/login")
    .get(usersController.renderLogin)
    .post(
        saveRedirectUrl,
        passport.authenticate("local", {
            failureRedirect: "/login",
            failureFlash: true,
        }),
        usersController.login
    );

// ── Logout ───────────────────────────────────────────────────────────────────
router.get("/logout", usersController.logout);

module.exports = router;
