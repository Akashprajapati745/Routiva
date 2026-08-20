// =====================================================
// IMPORT REQUIRED PACKAGES
// =====================================================

const express = require("express"); // Import Express framework
const app = express(); // Create Express application

const mongoose = require("mongoose"); // Import Mongoose for MongoDB
const path = require("path"); // Helps work with file and folder paths

const methodOverride = require("method-override"); // Allows PUT and DELETE from HTML forms
const ejsMate = require("ejs-mate"); // Enables EJS layouts

const session = require("express-session"); // Creates user sessions
const { MongoStore } = require("connect-mongo"); // Stores sessions inside MongoDB

const flash = require("connect-flash"); // Temporary success/error messages

const passport = require("passport"); // Authentication middleware
const LocalStrategy = require("passport-local"); // Username/password authentication strategy

const multer = require("multer"); // Used to identify Multer upload errors

require("dotenv").config(); // Loads variables from .env


// =====================================================
// IMPORT MODELS
// =====================================================

const Listing = require("./models/listing.js"); // Listing model
const User = require("./models/user.js"); // User model


// =====================================================
// IMPORT ERROR HANDLER
// =====================================================

const ExpressError = require("./utils/ExpressError.js"); // Custom Express error class


// =====================================================
// IMPORT CONTROLLER
// =====================================================

const homeController = require("./controllers/home.js"); // Home page controller


// =====================================================
// IMPORT ROUTES
// =====================================================

const listingRouter = require("./routes/listing.js"); // Listing routes
const reviewRouter = require("./routes/review.js"); // Review routes
const userRouter = require("./routes/user.js"); // User/auth routes


// =====================================================
// MONGODB CONNECTION URL
// =====================================================

// Gets MongoDB Atlas connection URL from .env
const dbUrl = process.env.ATLASDB_URL;


// =====================================================
// EXPRESS / EJS CONFIGURATION
// =====================================================

// Set EJS as the template engine
app.set("view engine", "ejs");

// Tell Express where EJS files are located
app.set("views", path.join(__dirname, "views"));


// =====================================================
// BASIC MIDDLEWARE
// =====================================================

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Parse JSON data
app.use(express.json());

// Enable PUT and DELETE methods from HTML forms
app.use(methodOverride("_method"));

// Enable EJS Mate layouts
app.engine("ejs", ejsMate);

// Make files inside public folder accessible
app.use(express.static(path.join(__dirname, "public")));


// =====================================================
// MONGODB CONNECTION
// =====================================================

async function main() {

    // Connect to MongoDB Atlas
    // family: 4 forces IPv4 connection
    await mongoose.connect(dbUrl, {
        family: 4,
    });

    console.log("Connected to DB");
}


// =====================================================
// START APPLICATION AFTER DATABASE CONNECTION
// =====================================================

main()
    .then(() => {


        // =================================================
        // MONGODB SESSION STORE
        // =================================================

        // Reuse the SAME MongoDB connection
        // instead of creating another MongoDB connection
        const store = MongoStore.create({

            client: mongoose.connection.getClient(),

            // Secret used by connect-mongo
            crypto: {
                secret:
                    process.env.SESSION_SECRET ||
                    "change-this-session-secret",
            },

            // Session will be updated only after 24 hours
            touchAfter: 24 * 3600,
        });


        // Handle MongoDB session-store errors
        store.on("error", (err) => {

            console.log(
                "ERROR IN MONGO SESSION STORE:",
                err
            );

        });


        // =================================================
        // SESSION CONFIGURATION
        // =================================================

        const sessionOptions = {

            // Store sessions inside MongoDB
            store: store,

            // Secret used to sign session cookie
            secret:
                process.env.SESSION_SECRET ||
                "change-this-session-secret",

            // Don't save session again if nothing changed
            resave: false,

            // Keep this true to preserve your original behavior
            saveUninitialized: true,

            // Cookie configuration
            cookie: {

                // Cookie remains valid for 7 days
                maxAge:
                    7 * 24 * 60 * 60 * 1000,

                // Prevent JavaScript from accessing cookie
                httpOnly: true,
            },
        };


        // =================================================
        // ENABLE SESSION
        // =================================================

        app.use(session(sessionOptions));


        // =================================================
        // ENABLE FLASH MESSAGES
        // =================================================

        app.use(flash());


        // =================================================
        // PASSPORT CONFIGURATION
        // =================================================

        // Initialize Passport
        app.use(passport.initialize());

        // Allow Passport to use sessions
        app.use(passport.session());


        // Use Local Strategy for username/password login
        passport.use(
            new LocalStrategy(
                User.authenticate()
            )
        );


        // Store logged-in user's ID in session
        passport.serializeUser(
            User.serializeUser()
        );


        // Retrieve user from session
        passport.deserializeUser(
            User.deserializeUser()
        );


        // =================================================
        // GLOBAL TEMPLATE VARIABLES
        // =================================================

        app.use((req, res, next) => {

            // Success flash messages
            res.locals.success =
                req.flash("success");

            // Error flash messages
            res.locals.error =
                req.flash("error");

            // Current logged-in user
            res.locals.currUser =
                req.user;

            next();
        });


        // =================================================
        // ROUTES
        // =================================================

        // -------------------------------------------------
        // HOME ROUTE
        // -------------------------------------------------

        app.get(
            "/",
            homeController.renderHome
        );


        // -------------------------------------------------
        // LISTING ROUTES
        // -------------------------------------------------

        app.use(
            "/listings",
            listingRouter
        );


        // -------------------------------------------------
        // REVIEW ROUTES
        // -------------------------------------------------

        app.use(
            "/listings/:id/reviews",
            reviewRouter
        );


        // -------------------------------------------------
        // USER / AUTH ROUTES
        // -------------------------------------------------

        app.use(
            "/",
            userRouter
        );


        // =================================================
        // 404 - PAGE NOT FOUND
        // =================================================

        app.all(
            "/*splat",
            (req, res, next) => {

                next(
                    new ExpressError(
                        404,
                        "Page Not Found!"
                    )
                );

            }
        );


        // =================================================
        // MULTER FILE SIZE ERROR
        // =================================================

        // This catches Multer's LIMIT_FILE_SIZE error.
        // The actual 2MB limit must be configured
        // in your multer upload middleware.

        app.use(
            (err, req, res, next) => {

                if (
                    err instanceof multer.MulterError &&
                    err.code === "LIMIT_FILE_SIZE"
                ) {

                    req.flash(
                        "error",
                        "File size should be less than 2MB."
                    );

                    // Redirect user back to listing form
                    return res.redirect(
                        "/listings/new"
                    );
                }

                next(err);
            }
        );


        // =================================================
        // GLOBAL ERROR HANDLER
        // =================================================

        app.use(
            (err, req, res, next) => {

                console.error(err);

                // Default status code and message
                let {
                    statusCode = 500,
                    message =
                        "Something went wrong!!",
                } = err;


                // Render error page
                res
                    .status(statusCode)
                    .render(
                        "error.ejs",
                        {
                            message,
                        }
                    );

            }
        );


        // =================================================
        // START EXPRESS SERVER
        // =================================================

        app.listen(8080, () => {

            console.log(
                "server is listening on port 8080"
            );

        });

    })


// =====================================================
// DATABASE CONNECTION ERROR
// =====================================================

.catch((err) => {

    console.log(
        "MongoDB connection error:",
        err
    );

});