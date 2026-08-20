const Listing = require("../models/listing");

module.exports.renderHome = async (req, res) => {
    // Pull real data from the database so the homepage never shows fake numbers.
    const [listingCount, featuredListings, countries] = await Promise.all([
        Listing.countDocuments({}),
        Listing.find({}).sort({ _id: -1 }).limit(6),
        Listing.distinct("country"),
    ]);

    const reviewCount = await Listing.aggregate([
        { $project: { reviewCount: { $size: { $ifNull: ["$reviews", []] } } } },
        { $group: { _id: null, total: { $sum: "$reviewCount" } } },
    ]);

    const stats = {
        listings: listingCount,
        destinations: countries.filter(Boolean).length,
        reviews: (reviewCount[0] && reviewCount[0].total) || 0,
    };

    res.render("home.ejs", { featuredListings, stats });
};
