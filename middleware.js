const mongoose = require("mongoose");
const ExpressError = require("./utils/ExpressError.js");
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const Booking = require("./models/booking.js");
const { listingSchema, reviewSchema, bookingSchema } = require("./schema.js");

/**
 * Middleware: Ensure the user is authenticated.
 * Saves the originally-requested URL so we can redirect back after login.
 */
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        const accept = req.headers.accept || "";
        const wantsJson = req.xhr || accept.includes("application/json");
        req.flash("error", "You must be logged in to do that.");

        if (wantsJson) {
            req.session.redirectUrl = req.get("Referer") || "/listings";
            return req.session.save(() => {
                res.status(401).json({
                    success: false,
                    redirectUrl: "/login",
                    message: "You must be logged in to do that.",
                });
            });
        }

        req.session.redirectUrl = req.method === "GET" ? req.originalUrl : (req.get("Referer") || "/listings");
        return res.redirect("/login");
    }
    next();
};

/**
 * Middleware: Restore the saved redirect URL into res.locals so it survives
 * the passport login redirect (which overwrites req.session).
 */
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

/**
 * Middleware: Ensure the logged-in user owns the listing they are trying
 * to edit or delete.
 */
module.exports.isOwner = async (req, res, next) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found.");
        return res.redirect("/listings");
    }

    // Guard against listings that were seeded without an owner
    if (!listing.owner || !listing.owner.equals(req.user._id)) {
        req.flash("error", "You do not have permission to do that.");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

/**
 * Middleware: Ensure the logged-in user is the author of the review they are
 * trying to delete.
 */
module.exports.isReviewAuthor = async (req, res, next) => {
    const { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review not found.");
        return res.redirect(`/listings/${id}`);
    }

    if (!review.author || !review.author.equals(req.user._id)) {
        req.flash("error", "You do not have permission to delete that review.");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

/**
 * Middleware: Validate listing form data with Joi.
 */
module.exports.validateListing = (req, res, next) => {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};

/**
 * Middleware: Validate review form data with Joi.
 */
module.exports.validateReview = (req, res, next) => {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    }
    next();
};

/**
 * Middleware: Validate booking form data with Joi.
 */
module.exports.validateBooking = (req, res, next) => {
    const { error } = bookingSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(", ");
        if (req.params.id && mongoose.Types.ObjectId.isValid(req.params.id)) {
            req.flash("error", errMsg);
            return res.redirect(`/listings/${req.params.id}`);
        }
        throw new ExpressError(400, errMsg);
    }
    next();
};

/**
 * Middleware: Ensure the logged-in user is the guest who created this booking.
 */
module.exports.isBookingGuest = async (req, res, next) => {
    const { bookingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        req.flash("error", "Invalid booking ID.");
        return res.redirect("/bookings");
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }

    if (!booking.user || !booking.user.equals(req.user._id)) {
        req.flash("error", "You do not have permission to manage this booking.");
        return res.redirect("/bookings");
    }

    req.booking = booking;
    next();
};

/**
 * Middleware: Ensure the logged-in user owns the listing for this booking.
 */
module.exports.isBookingPropertyOwner = async (req, res, next) => {
    const { bookingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        req.flash("error", "Invalid booking ID.");
        return res.redirect("/bookings?tab=requests");
    }

    const booking = await Booking.findById(bookingId).populate("listing");
    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings?tab=requests");
    }

    if (!booking.listing || !booking.listing.owner || !booking.listing.owner.equals(req.user._id)) {
        req.flash("error", "You do not have permission to manage bookings for this property.");
        return res.redirect("/bookings");
    }

    req.booking = booking;
    next();
};
