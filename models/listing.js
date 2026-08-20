const mongoose = require("mongoose");
const Review = require("./review.js");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
    title:{
        type: String,
        required: true
    },
    description:{
        type: String
    },
    image: {
  filename: {
    type: String,
    default: "listingimage",
  },
  url: {
    type: String,
    default:
      "https://images.unsplash.com/photo-1499678329028-101435549a4e?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    set: function (v) {
      return v === ""
        ? "https://images.unsplash.com/photo-1499678329028-101435549a4e?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        : v;
    },
  },
},
    price:{
        type: Number,
        min : 1
    },
    location:{
        type: String
    },
    country:{
        type: String
    },
    reviews : [
      {
      type : Schema.Types.ObjectId,
      ref : "Review",
    },
  ],
  owner:{
    type : Schema.Types.ObjectId,
    ref : "User",
  },

  geometry: {
    type: {
        type: String,
        enum: ["Point"],
        required: true
    },
    coordinates: {
        type: [Number],
        required: true
    },
},
category: {
    type: String,
    enum: [
        "Beachfront",
        "Mountains",
        "Luxury",
        "City",
        "Budget Friendly",
        "New & Noteworthy"
    ],
    required: true
},
});

listingSchema.post("findOneAndDelete" , async (listing) => {
  if(listing) {
    await Review.deleteMany({_id: {$in : listing.reviews}})
  }
})
const Listing = mongoose.model("Listing" , listingSchema);
module.exports = Listing;