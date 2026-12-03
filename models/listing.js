const mongoose = require("mongoose");
const Review = require("./review.js");

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    required: true,
  },

  image: {
    filename: {
      type: String,
      default: "listingimage",
    },
    url: {
      type: String,
      default: "https://images.unsplash.com/photo-1505691938895-1758d7feb511",
    },
  },

  price: {
    type: Number,
    min: 0,
  },

  location: {
    type: String,
  },

  // Fine-grained location fields (optional, backward-compatible)
  city: {
    type: String,
    default: "",
    index: true,
  },

  state: {
    type: String,
    default: "",
    index: true,
  },

  country: {
    type: String,
    default: "",
    index: true,
  },

  // Property category
  propertyType: {
    type: String,
    enum: ["Hotel", "Villa", "Apartment", "Cottage", "Resort", "Homestay", "Hostel", "Other"],
    default: "Other",
    index: true,
  },

  // Approximate city-centre coordinates for demo listings
  latitude: {
    type: Number,
    default: null,
  },

  longitude: {
    type: Number,
    default: null,
  },

  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
    },
  ],

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
});

// Cascade-delete reviews and clean up user wishlists/pending bookings when listing is deleted
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({
      _id: { $in: listing.reviews },
    });
    await mongoose.model("User").updateMany(
      { wishlist: listing._id },
      { $pull: { wishlist: listing._id } }
    );
    await mongoose.model("Booking").updateMany(
      { listing: listing._id, status: "Pending" },
      { status: "Cancelled" }
    );
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;