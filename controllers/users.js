const User = require("../models/user.js");
const passport = require("passport");

// GET /signup
module.exports.renderSignup = (req, res) => {
    res.render("users/signup");
};

// POST /signup
module.exports.signup = async (req, res) => {
    const { username, email, password } = req.body;
    const newUser = new User({ email, username });

    // passport-local-mongoose hashes the password and saves
    const registeredUser = await User.register(newUser, password);

    // Automatically log them in after registration
    req.login(registeredUser, (err) => {
        if (err) return next(err);
        req.flash("success", `Welcome to WanderLust, ${registeredUser.username}!`);
        res.redirect("/listings");
    });
};

// GET /login
module.exports.renderLogin = (req, res) => {
    res.render("users/login");
};

// POST /login — passport.authenticate is applied in the router
module.exports.login = (req, res) => {
    req.flash("success", `Welcome back, ${req.user.username}!`);
    const redirectUrl = res.locals.redirectUrl || "/listings";
    delete req.session.redirectUrl;
    res.redirect(redirectUrl);
};

// GET /logout
module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.flash("success", "You have been logged out. See you soon!");
        res.redirect("/listings");
    });
};
