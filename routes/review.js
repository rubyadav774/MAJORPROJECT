const express=require('express');
const router=express.Router({mergeParams:true});
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");

const Review=require('../Model/review.js');
const Listing=require('../Model/listing.js');

const { validateReview, isLoggedIn,isReviewAuthor } = require("../middleware.js");
const reviewController=require("../controllers/review.js");


//Review rout
//post Review rout
router.post("/", isLoggedIn,validateReview,wrapAsync(reviewController.createReview));

//delete review rout
router.delete("/:reviewId",
    isLoggedIn,isReviewAuthor, 
    wrapAsync(reviewController.deleteReview));

module.exports=router;