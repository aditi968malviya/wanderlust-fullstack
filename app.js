// ── Environment variables (must be first) ─────────────────────────────────────
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

// ── Validate required environment variables ───────────────────────────────────
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderlust";
const SECRET    = process.env.SECRET    || "fallback_secret_change_in_production";
const PORT      = parseInt(process.env.PORT) || 8080;

// ── Core dependencies ─────────────────────────────────────────────────────────
const express       = require("express");
const app           = express();
const mongoose      = require("mongoose");
const path          = require("path");
const methodOverride = require("method-override");
const ejsMate       = require("ejs-mate");

// ── Auth & Session ────────────────────────────────────────────────────────────
const session   = require("express-session");
const flash     = require("connect-flash");
const passport  = require("passport");
const LocalStrategy = require("passport-local");
const User      = require("./models/user.js");

// ── Utilities ─────────────────────────────────────────────────────────────────
const ExpressError = require("./utils/ExpressError.js");

// ── Routers ───────────────────────────────────────────────────────────────────
const listingRouter  = require("./routes/listing.js");
const reviewRouter   = require("./routes/review.js");
const userRouter     = require("./routes/user.js");
const wishlistRouter = require("./routes/wishlist.js");
const bookingRouter  = require("./routes/booking.js");
const Listing        = require("./models/listing.js");

// ── Database connection ───────────────────────────────────────────────────────
main()
    .then(() => console.log("✔  Connected to MongoDB"))
    .catch((err) => {
        console.error("✘  MongoDB connection failed:", err.message);
        process.exit(1);
    });

async function main() {
    await mongoose.connect(MONGO_URL);
}

// ── View engine ───────────────────────────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// ── Built-in middleware ───────────────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// ── Session configuration ─────────────────────────────────────────────────────
const sessionOptions = {
    secret: SECRET,
    resave: false,
    saveUninitialized: false, // better practice: don't save empty sessions
    cookie: {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        maxAge:  7 * 24 * 60 * 60 * 1000,
        httpOnly: true, // XSS protection
    },
};

app.use(session(sessionOptions));
app.use(flash());

// ── Passport ──────────────────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ── Global template locals ────────────────────────────────────────────────────
app.use((req, res, next) => {
    res.locals.success     = req.flash("success");
    res.locals.error       = req.flash("error");
    res.locals.currUser    = req.user;   // available in every EJS template
    res.locals.wishlistIds = req.user && Array.isArray(req.user.wishlist)
        ? req.user.wishlist.map((id) => id.toString())
        : [];
    next();
});

// ── Home route ────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
    res.render("home");
});

// ── Mounted routers ───────────────────────────────────────────────────────────
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/wishlist", wishlistRouter);
app.use("/bookings", bookingRouter);
app.use("/", userRouter);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// ── Centralized error handler ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
    const { status = 500, message = "Something went wrong" } = err;
    // Do not expose stack traces in production
    if (process.env.NODE_ENV !== "production") {
        console.error(err.stack);
    }
    res.status(status).render("listings/error", { err: { status, message } });
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`✔  Server listening on port ${PORT}`);
});
