const Joi = require('joi');
module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),

        // Optional new fields — allow empty string or null for backward compat
        city: Joi.string().allow("", null),
        state: Joi.string().allow("", null),
        propertyType: Joi.string()
            .valid("Hotel", "Villa", "Apartment", "Cottage", "Resort", "Homestay", "Hostel", "Other")
            .allow("", null),
        latitude: Joi.number().allow(null),
        longitude: Joi.number().allow(null),

        image: Joi.object({
            url: Joi.string().allow("", null)
        }),

        price: Joi.number().required().min(0)
    }).required()
});

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        comment: Joi.string().required(),
        rating: Joi.number().required().min(1).max(5)
    }).required()
});

module.exports.bookingSchema = Joi.object({
    booking: Joi.object({
        checkIn: Joi.string()
            .pattern(/^\d{4}-\d{2}-\d{2}$/)
            .required()
            .messages({
                "string.pattern.base": "Please select a valid check-in date.",
                "any.required": "Check-in date is required."
            }),
        checkOut: Joi.string()
            .pattern(/^\d{4}-\d{2}-\d{2}$/)
            .required()
            .messages({
                "string.pattern.base": "Please select a valid check-out date.",
                "any.required": "Check-out date is required."
            }),
        guests: Joi.number()
            .integer()
            .min(1)
            .max(20)
            .required()
            .messages({
                "number.base": "Number of guests must be a valid number.",
                "number.min": "Number of guests must be at least 1.",
                "any.required": "Number of guests is required."
            })
    }).required()
});