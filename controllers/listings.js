const Listing=require("../Model/listing.js");

module.exports.index =async(req,res)=>{
    const allListings=await Listing.find({}).populate("owner");
    res.render("listings/index",{allListings, title:"All Listing"});
};

module.exports.renderNewForm=(req,res) => {
    
    res.render('listings/new',{title: "Create a New Listing" });
};

module.exports.showListing= async(req,res)=>{
    
    let{id}=req.params;
    const listing=await Listing.findById(id).populate({path: "reviews",populate:{path:"author"}}).populate("owner");
    if(!listing){
        req.flash("error","Listing you requested does not exit !");
        return res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show",{listing, title:"Show Listing"});
};

module.exports.createListing= async(req,res,next)=>{
        let url=req.file.path;
        let filename=req.file.filename;
        
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image={url,filename};
        await newListing.save();
        req.flash("success","New Listing created");
        res.redirect("/listings");
    };

module.exports.renderEditForm= async(req,res)=>{
    const{id}=req.params;
    const listing= await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested does not exit !");
        return res.redirect("/listings");
    }
    let originalImageUrl=listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload","/upload/w_250");
    res.render("listings/edit", {listing, originalImageUrl, title: "Edit List"});
};

module.exports.updateListing= async(req,res)=>{
    let{id}=req.params;
    let listing=await Listing.findByIdAndUpdate(id,{...req.body.listing},{new:true});

    if(typeof req.file !== "undefined"){
    let url=req.file.path;
    let filename=req.file.filename;
    listing.image={url,filename};
    await listing.save();
    }
    req.flash("success","Listing updated");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing= async(req,res)=>{
    let{id}=req.params;
    let deletedlisting= await Listing.findByIdAndDelete(id);
    console.log(deletedlisting);
    req.flash("success"," Listing deleted");
    res.redirect('/listings');
};