const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {
    isLoggedIn,
    isBookingGuest,
    isBookingPropertyOwner,
} = require("../middleware.js");
const bookingsController = require("../controllers/bookings.js");

// GET /bookings — My Bookings & Property Booking Requests
router.get("/", isLoggedIn, wrapAsync(bookingsController.myBookings));

// GET /bookings/:bookingId — Single booking details
router.get("/:bookingId", isLoggedIn, wrapAsync(bookingsController.showBooking));

// PATCH /bookings/:bookingId/cancel — Guest cancels pending booking
router.patch(
    "/:bookingId/cancel",
    isLoggedIn,
    wrapAsync(isBookingGuest),
    wrapAsync(bookingsController.cancelBooking)
);

// PATCH /bookings/:bookingId/confirm — Property owner confirms pending booking
router.patch(
    "/:bookingId/confirm",
    isLoggedIn,
    wrapAsync(isBookingPropertyOwner),
    wrapAsync(bookingsController.confirmBooking)
);

// PATCH /bookings/:bookingId/reject — Property owner rejects pending booking (status -> Cancelled)
router.patch(
    "/:bookingId/reject",
    isLoggedIn,
    wrapAsync(isBookingPropertyOwner),
    wrapAsync(bookingsController.rejectBooking)
);

module.exports = router;
