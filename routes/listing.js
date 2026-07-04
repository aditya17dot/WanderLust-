const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema} = require("../schema.js");
const {isLoggedIn} = require("../Middleware.js");

const validateListing = (req,res,next)=>{
   let {error} = listingSchema.validate(req.body);
  if(error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400,errMsg);
  }else {
    next();
  }
};



//Index Route
router.get("/",wrapAsync( async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
}));

//New Route
router.get("/new", isLoggedIn,(req, res) => {
  console.log(req.user);
  
  res.render("listings/new.ejs");
});

//Show Route
router.get("/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews").populate("owner");
  if(!listing){
    req.flash("error","Requested Listing Does Not Exist!");
    return res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show.ejs", { listing });
}));

//Create Route
router.post("/",
  isLoggedIn,
  validateListing,
   wrapAsync (async (req, res,next) => {
 
  const newListing = new Listing(req.body.listing);
  await newListing.save();
  req.flash("success" , "New Listing Created!");
  res.redirect("/listings");
  if (!req.body.listing.image || req.body.listing.image === "") {
    req.body.listing.image = "https://images.unsplash.com/photo-1501785888041-af3ef285b470?v=1";
}
}));

//Edit Route
router.get("/:id/edit",
  isLoggedIn,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing){
    req.flash("error","Requested Listing Does Not Exist!");
    return res.redirect("/listings");
  }
  res.render("listings/edit.ejs", { listing });
}));

// UPDATE ROUTE
router.put("/:id",
  isLoggedIn,
  validateListing,
  wrapAsync(async (req, res) => {
  
    let { id } = req.params;
    let listing = await Listing.findById(id);
    
    listing.title = req.body.listing.title;
    listing.description = req.body.listing.description;
    listing.price = req.body.listing.price;
    listing.location = req.body.listing.location;
    listing.country = req.body.listing.country;

    // Check if a new image link was passed
    if (req.body.listing.image && req.body.listing.image.trim() !== "") {
        listing.image = { url: req.body.listing.image, filename: "listingimage" }; 
    }

    await listing.save();
     req.flash("success" , "Listing Updated!");
    res.redirect(`/listings/${id}`);
}));

//Delete Route
router.delete("/:id",
  isLoggedIn,
  wrapAsync(async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success" , "Listing Deleted!");
  res.redirect("/listings");
}));

module.exports = router;
