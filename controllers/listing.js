const Listing = require("../models/listing")


// module.exports.index = async (req,res)=>{
//     const allListings = await Listing.find({});
//     res.render("listings/index.ejs" , {allListings})
// };

module.exports.index = async (req, res) => {

    const { search, category } = req.query;
    let filter = {};

    // Search
    if (search) {
        filter.$or = [
            {
                title: {
                    $regex: search,
                    $options: "i"
                }
            },
            {
                location: {
                    $regex: search,
                    $options: "i"
                }
            }
        ];
    }

    // Category
    if (category) {
        filter.category = category;
    }

    const allListings = await Listing.find(filter);

    res.render("listings/index", {
        allListings,
        category,
        search
    });
};

module.exports.renderNewForm = (req,res) =>{
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({
        path : "reviews",
    populate : {
        path : "author",
      },
    })
        .populate("owner");
    if(!listing){
        req.flash("error" , "Listing does not exist!");
        return res.redirect("/listings")
    }
    res.render("listings/show.ejs" , {listing});
};

module.exports.createListing = async (req, res, next) => {
    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    newListing.image = {
        url,
        filename
    };

    const searchLocation = `${req.body.listing.location}, ${req.body.listing.country}`;

    const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchLocation)}&limit=1`,
        {
            headers: {
                "User-Agent": "WanderLust-Project"
            }
        }
    );

    const data = await response.json();

    if (data.length === 0) {
        req.flash("error", "Location could not be found.");
        return res.redirect("/listings/new");
    }

    newListing.geometry = {
        type: "Point",
        coordinates: [
            Number(data[0].lon),
            Number(data[0].lat)
        ]
    };

    await newListing.save();

    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req,res,next) =>{
    
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error" , "Listing does not exist!");
        return res.redirect("/listings")
    }
    res.render("listings/edit.ejs" , {listing});
};



// ye gpt ka h 
module.exports.updateListing = async (req, res) => {
    let { id } = req.params;

    let listing = await Listing.findById(id);

    // Check if location/country changed
    let locationChanged =
        listing.location !== req.body.listing.location ||
        listing.country !== req.body.listing.country;

    // Update normal listing fields
    Object.assign(listing, req.body.listing);

    // Only geocode if location/country changed
    if (locationChanged) {

        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
                req.body.listing.location + ", " + req.body.listing.country
            )}`,
            {
                headers: {
                    "User-Agent": "WanderLust/1.0",
                    "Accept": "application/json"
                }
            }
        );

        if (!response.ok) {
            req.flash("error", "Could not find the location.");
            return res.redirect(`/listings/${id}/edit`);
        }

        const data = await response.json();

        if (data.length === 0) {
            req.flash("error", "Location could not be found.");
            return res.redirect(`/listings/${id}/edit`);
        }

        listing.geometry = {
            type: "Point",
            coordinates: [
                Number(data[0].lon),
                Number(data[0].lat)
            ]
        };
    }

    // Update image only if new image was uploaded
    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }

    await listing.save();

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

// ye code mera h 
// module.exports.updateListing = async (req,res) => {
//     let {id} = req.params;
//     let listing = await Listing.findByIdAndUpdate(id, {...req.body.listing});

//     if(typeof req.file != "undefined"){
        
//         let url = req.file.path;
//         let filename = req.file.filename;
//         listing.image = {url , filename};
//         await listing.save();
//     }
//     req.flash("success" , "Listing Updated!");
//     res.redirect(`/listings/${id}`);
// };

module.exports.destroyListing = async (req,res) =>{
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success" , "Listing Deleted!");
    res.redirect("/listings")
};

