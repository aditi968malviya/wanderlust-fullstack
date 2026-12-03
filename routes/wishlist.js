const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const wishlistController = require("../controllers/wishlist.js");

// GET /wishlist
router.get("/", isLoggedIn, wrapAsync(wishlistController.getWishlist));

// POST /wishlist/:listingId
router.post("/:listingId", isLoggedIn, wrapAsync(wishlistController.addToWishlist));

// DELETE /wishlist/:listingId
router.delete("/:listingId", isLoggedIn, wrapAsync(wishlistController.removeFromWishlist));

module.exports = router;
