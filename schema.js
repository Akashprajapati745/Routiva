const Joi = require('joi');

module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),
        category: Joi.string()
            .valid(
                "Beachfront",
                "Mountains",
                "Luxury",
                "City",
                "Budget Friendly",
                "New & Noteworthy"
            )
            .required(),
      price: Joi.number()
    .min(0)
    .required()
    .messages({
        "number.min": "Price is to low"
    }),

        image: Joi.object({
            filename: Joi.string().allow("", null),
            url: Joi.string().allow("", null),
        }),
    }),
});

module.exports.reviewSchema = Joi.object({
    review : Joi.object({
        rating : Joi.number().required().min(1).max(5),
        comment : Joi.string().required(),
    }).required()
})