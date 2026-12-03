const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isReviewAuthor, validateReview } = require("../middleware.js");
const reviewsController = require("../controllers/reviews.js");

// POST /listings/:id/reviews
router.post("/", isLoggedIn, validateReview, wrapAsync(reviewsController.createReview));

// DELETE /listings/:id/reviews/:reviewId
router.delete(
    "/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewsController.destroyReview)
);

module.exports = router;