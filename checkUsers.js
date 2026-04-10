const mongoose = require('mongoose');
const User = require('./Model/user.js');

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function checkUsers() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("Connected to MongoDB");

        const users = await User.find({});
        if (users.length === 0) {
            console.log("No users found in the database. Please create a user first via the signup page.");
        } else {
            console.log("Existing users:");
            users.forEach(user => {
                console.log(`ID: ${user._id}, Username: ${user.username}`);
            });
        }
    } catch (err) {
        console.log("Error:", err);
    } finally {
        await mongoose.disconnect();
    }
}

checkUsers();