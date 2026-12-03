const mongoose = require("mongoose");
const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function parseUtcDate(dateStr) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || "").trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const d = new Date(Date.UTC(year, month - 1, day));
    if (
        d.getUTCFullYear() !== year ||
        d.getUTCMonth() !== month - 1 ||
        d.getUTCDate() !== day
    ) {
        return null;
    }
    return d;
}

function getTodayUtcMidnight() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

function calculateNights(checkInDate, checkOutDate) {
    return Math.round((checkOutDate.getTime() - checkInDate.getTime()) / MS_PER_DAY);
}

// POST /listings/:id/bookings
module.exports.createBooking = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid listing ID.");
        return res.redirect("/listings");
    }

    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested does not exist.");
        return res.redirect("/listings");
    }

    // Prevent owners from booking their own property
    if (listing.owner && listing.owner.equals(req.user._id)) {
        req.flash("error", "You cannot book your own listing.");
        return res.redirect(`/listings/${id}`);
    }

    const { checkIn, checkOut, guests } = req.body.booking || {};
    const checkInDate = parseUtcDate(checkIn);
    const checkOutDate = parseUtcDate(checkOut);

    if (!checkInDate || !checkOutDate) {
        req.flash("error", "Please enter valid check-in and check-out dates.");
        return res.redirect(`/listings/${id}`);
    }

    const today = getTodayUtcMidnight();
    if (checkInDate < today) {
        req.flash("error", "Check-in date cannot be in the past.");
        return res.redirect(`/listings/${id}`);
    }

    if (checkOutDate <= checkInDate) {
        req.flash("error", "Check-out date must be after check-in date.");
        return res.redirect(`/listings/${id}`);
    }

    const nights = calculateNights(checkInDate, checkOutDate);
    if (nights < 1) {
        req.flash("error", "Booking must be for at least 1 night.");
        return res.redirect(`/listings/${id}`);
    }

    const guestCount = parseInt(guests, 10);
    if (isNaN(guestCount) || guestCount < 1) {
        req.flash("error", "Number of guests must be at least 1.");
        return res.redirect(`/listings/${id}`);
    }

    if (typeof listing.price !== "number" || listing.price < 0) {
        req.flash("error", "This listing does not have a valid nightly price.");
        return res.redirect(`/listings/${id}`);
    }

    // Prevent requesting dates that are already confirmed for this property
    const conflictingBooking = await Booking.findOne({
        listing: listing._id,
        status: "Confirmed",
        checkIn: { $lt: checkOutDate },
        checkOut: { $gt: checkInDate },
    });

    if (conflictingBooking) {
        req.flash(
            "error",
            "This property is already confirmed for overlapping dates. Please choose different dates."
        );
        return res.redirect(`/listings/${id}`);
    }

    // Always calculate total price on the server
    const serverTotalPrice = nights * listing.price;

    const booking = new Booking({
        listing: listing._id,
        user: req.user._id,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guests: guestCount,
        totalPrice: serverTotalPrice,
        status: "Pending",
    });

    await booking.save();

    req.flash(
        "success",
        `Booking request submitted for ${listing.title}! (${nights} night${nights > 1 ? "s" : ""}, Total: ₹${serverTotalPrice.toLocaleString("en-IN")})`
    );
    res.redirect("/bookings");
};

// GET /bookings
module.exports.myBookings = async (req, res) => {
    const myBookingsRaw = await Booking.find({ user: req.user._id })
        .populate({
            path: "listing",
            populate: { path: "owner", select: "username email" },
        })
        .sort({ createdAt: -1 })
        .lean();

    const myBookings = myBookingsRaw.map((b) => ({
        ...b,
        nights: calculateNights(new Date(b.checkIn), new Date(b.checkOut)),
    }));

    const ownedListings = await Listing.find({ owner: req.user._id })
        .select("_id")
        .lean();
    const ownedListingIds = ownedListings.map((l) => l._id);

    const ownerRequestsRaw = ownedListingIds.length
        ? await Booking.find({ listing: { $in: ownedListingIds } })
              .populate("listing")
              .populate("user", "username email")
              .sort({ createdAt: -1 })
              .lean()
        : [];

    const ownerRequests = ownerRequestsRaw.map((b) => ({
        ...b,
        nights: calculateNights(new Date(b.checkIn), new Date(b.checkOut)),
    }));

    const pendingRequestsCount = ownerRequests.filter((b) => b.status === "Pending").length;
    const activeTab = req.query.tab === "requests" ? "requests" : "trips";

    res.render("bookings/index", {
        myBookings,
        ownerRequests,
        pendingRequestsCount,
        activeTab,
    });
};

// GET /bookings/:bookingId
module.exports.showBooking = async (req, res) => {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        req.flash("error", "Invalid booking ID.");
        return res.redirect("/bookings");
    }

    const booking = await Booking.findById(bookingId)
        .populate({
            path: "listing",
            populate: { path: "owner", select: "username email" },
        })
        .populate("user", "username email")
        .lean();

    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/bookings");
    }

    const isGuest = booking.user && booking.user._id.equals(req.user._id);
    const isHost =
        booking.listing &&
        booking.listing.owner &&
        booking.listing.owner._id.equals(req.user._id);

    if (!isGuest && !isHost) {
        req.flash("error", "You do not have permission to view this booking.");
        return res.redirect("/bookings");
    }

    const nights = calculateNights(new Date(booking.checkIn), new Date(booking.checkOut));

    res.render("bookings/show", { booking, nights, isGuest, isHost });
};

// PATCH /bookings/:bookingId/cancel
module.exports.cancelBooking = async (req, res) => {
    const booking = req.booking;

    if (booking.status !== "Pending") {
        req.flash("error", "Only pending bookings can be cancelled.");
        return res.redirect("/bookings");
    }

    booking.status = "Cancelled";
    await booking.save();

    req.flash("success", "Your booking has been cancelled.");
    res.redirect("/bookings");
};

// PATCH /bookings/:bookingId/confirm
module.exports.confirmBooking = async (req, res) => {
    const booking = req.booking;

    if (booking.status !== "Pending") {
        req.flash("error", "Only pending booking requests can be confirmed.");
        return res.redirect("/bookings?tab=requests");
    }

    // Server-side date overlap check against any existing Confirmed booking
    const conflictingBooking = await Booking.findOne({
        listing: booking.listing._id,
        status: "Confirmed",
        _id: { $ne: booking._id },
        checkIn: { $lt: booking.checkOut },
        checkOut: { $gt: booking.checkIn },
    });

    if (conflictingBooking) {
        req.flash(
            "error",
            "Cannot confirm booking: another confirmed booking exists for overlapping dates."
        );
        return res.redirect("/bookings?tab=requests");
    }

    booking.status = "Confirmed";
    await booking.save();

    req.flash("success", "Booking confirmed successfully!");
    res.redirect("/bookings?tab=requests");
};

// PATCH /bookings/:bookingId/reject
module.exports.rejectBooking = async (req, res) => {
    const booking = req.booking;

    if (booking.status !== "Pending") {
        req.flash("error", "Only pending booking requests can be rejected.");
        return res.redirect("/bookings?tab=requests");
    }

    booking.status = "Cancelled";
    await booking.save();

    req.flash("success", "Booking request rejected and marked as Cancelled.");
    res.redirect("/bookings?tab=requests");
};
