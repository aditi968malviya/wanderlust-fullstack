const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing, validateBooking } = require("../middleware.js");
const listingsController = require("../controllers/listings.js");
const bookingsController = require("../controllers/bookings.js");

// ── Index & Create ────────────────────────────────────────────────────────────
router
    .route("/")
    .get(wrapAsync(listingsController.index))
    .post(isLoggedIn, validateListing, wrapAsync(listingsController.createListing));

// ── New Listing Form ──────────────────────────────────────────────────────────
// Must be defined BEFORE /:id to avoid "new" being treated as an ID
router.get("/new", isLoggedIn, listingsController.renderNewForm);

// ── Show, Update, Delete ──────────────────────────────────────────────────────
router
    .route("/:id")
    .get(wrapAsync(listingsController.show))
    .put(isLoggedIn, isOwner, validateListing, wrapAsync(listingsController.updateListing))
    .delete(isLoggedIn, isOwner, wrapAsync(listingsController.destroyListing));

// ── Edit Listing Form ─────────────────────────────────────────────────────────
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingsController.renderEditForm));

// ── Create Booking for Listing ────────────────────────────────────────────────
router.post("/:id/bookings", isLoggedIn, validateBooking, wrapAsync(bookingsController.createBooking));

module.exports = router;