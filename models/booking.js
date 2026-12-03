const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema(
    {
        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
            index: true,
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        checkIn: {
            type: Date,
            required: true,
        },
        checkOut: {
            type: Date,
            required: true,
            validate: {
                validator: function (val) {
                    return !this.checkIn || val > this.checkIn;
                },
                message: "Check-out date must be after check-in date.",
            },
        },
        guests: {
            type: Number,
            required: true,
            min: [1, "At least 1 guest is required."],
        },
        totalPrice: {
            type: Number,
            required: true,
            min: [0, "Total price cannot be negative."],
        },
        status: {
            type: String,
            enum: ["Pending", "Confirmed", "Cancelled"],
            default: "Pending",
            index: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
