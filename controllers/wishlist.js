const mongoose = require("mongoose");
const User = require("../models/user.js");
const Listing = require("../models/listing.js");

function wantsJson(req) {
    const accept = req.headers.accept || "";
    return req.xhr || accept.includes("application/json");
}

// GET /wishlist
module.exports.getWishlist = async (req, res) => {
    const user = await User.findById(req.user._id).populate("wishlist").lean();
    const wishlistListings = (user && user.wishlist ? user.wishlist : []).filter(Boolean);
    res.render("wishlist/index", { wishlistListings });
};

// POST /wishlist/:listingId
module.exports.addToWishlist = async (req, res) => {
    const { listingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
        if (wantsJson(req)) {
            return res.status(400).json({ success: false, message: "Invalid listing ID." });
        }
        req.flash("error", "Invalid listing.");
        return res.redirect("/listings");
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
        if (wantsJson(req)) {
            return res.status(404).json({ success: false, message: "Listing not found." });
        }
        req.flash("error", "Listing not found.");
        return res.redirect("/listings");
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $addToSet: { wishlist: listing._id } },
        { new: true }
    );

    if (wantsJson(req)) {
        return res.json({
            success: true,
            wishlisted: true,
            count: updatedUser.wishlist.length,
            message: "Added to your wishlist.",
        });
    }

    req.flash("success", "Added to your wishlist!");
    res.redirect(req.get("Referer") || "/listings");
};

// DELETE /wishlist/:listingId
module.exports.removeFromWishlist = async (req, res) => {
    const { listingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
        if (wantsJson(req)) {
            return res.status(400).json({ success: false, message: "Invalid listing ID." });
        }
        req.flash("error", "Invalid listing.");
        return res.redirect("/wishlist");
    }

    const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $pull: { wishlist: listingId } },
        { new: true }
    );

    if (wantsJson(req)) {
        return res.json({
            success: true,
            wishlisted: false,
            count: updatedUser ? updatedUser.wishlist.length : 0,
            message: "Removed from your wishlist.",
        });
    }

    req.flash("success", "Removed from your wishlist.");
    res.redirect(req.get("Referer") || "/wishlist");
};
