if(process.env.NODE_ENV!=="production"){
    require('dotenv').config();
}

const express=require('express');
const app=express();
app.locals.success = [];
app.locals.error = [];
app.locals.currentUser = null;
const mongoose=require('mongoose');
const path=require('path');
const methodOverride=require('method-override');
const ejsMate=require('ejs-mate');
const ExpressError=require("./utils/ExpressError.js");
const listingRoute=require("./routes/listing.js");
const reviewRoute=require("./routes/review.js");
const session=require("express-session");
const MongoStore=require("connect-mongo").default;
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy= require("passport-local");
const User = require("./Model/user.js");
const userRoute=require("./routes/user.js");


const dbUrl = process.env.ATLASDB_URL;

if (!dbUrl) {
    throw new Error("ATLASDB_URL environment variable is not set. Please configure your MongoDB Atlas connection string.");
}

async function main(){
    await mongoose.connect(dbUrl);
    console.log("Connected to MongoDB Atlas:", dbUrl);
    return dbUrl;
}

app.set('view engine','ejs');
app.set('views',path.join(__dirname,'views'));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname, '/public')));


const sessionOption={
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    },
};

function initializeApp(storeUrl){
    const store = MongoStore.create({
        mongoUrl: storeUrl,
        crypto:{
            secret:process.env.SECRET,
        },
        touchAfter:24*3600,
    });
    store.on("error", function(e){
        console.log("Session store error", e);
    });

    const fullSessionOptions = { ...sessionOption, store };

    app.use(session(fullSessionOptions));
    app.use(flash());

    app.use(passport.initialize());
    app.use(passport.session());
    passport.use(new LocalStrategy(User.authenticate()));

    passport.serializeUser(User.serializeUser());
    passport.deserializeUser(User.deserializeUser());

    app.use((req, res, next) => {
        res.locals.success = req.flash("success") || [];
        res.locals.error = req.flash("error") || [];
        res.locals.currentUser = req.user || null;
        next();
    });

    app.use("/listings",listingRoute);
    app.use("/listings/:id/reviews",reviewRoute);
    app.use("/",userRoute);

    app.all(/.*/, (req,res,next)=>{
        next(new ExpressError(404,"Page not found"));
    });

    app.use((err,req,res,next)=>{
        let{statusCode=500,message="Something Went wrong"}=err;
        res.status(statusCode).render("error.ejs",{message,title:"error"});
       // res.status(statusCode).send(message);
    });
}




//app.get('/',(req,res)=>{
   // res.send("Hello Root");
//});

main().then((connectedUrl)=>{
    initializeApp(connectedUrl);
    app.listen(8080,()=>{
        console.log("Server is running on port 8080");
    });
}).catch((err)=>{
    console.error("Failed to start server:", err);
});


