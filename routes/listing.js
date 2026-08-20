if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}


const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn , isOwner , validateListing ,  multerErrorHandler} = require("../middleware.js")

const listingController = require("../controllers/listing.js");

const multer = require("multer");
const {storage} = require("../cloudConfig.js")
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2 MB
    }
});

const uploadImage = (req, res, next) => {
    upload.single("listing[image]")(req, res, (err) => {
        if (err) {
            return multerErrorHandler(err, req, res, next);
        }

        next();
    });
};

router.route("/")
    //Index route
    .get( wrapAsync(listingController.index))
    // Create route
    .post(isLoggedIn , uploadImage , validateListing , wrapAsync(listingController.createListing));
    

//New Route
router.get("/new" , isLoggedIn , listingController.renderNewForm);

router.route("/:id")
    // Show Route
    .get(wrapAsync(listingController.showListing))
    // update route
    .put(isLoggedIn , isOwner , uploadImage , validateListing, wrapAsync(listingController.updateListing))
    // delete route
    .delete(isLoggedIn , isOwner , wrapAsync(listingController.destroyListing));



//Edit Route
router.get("/:id/edit" , isOwner , isLoggedIn ,wrapAsync(listingController.renderEditForm));


module.exports = router;