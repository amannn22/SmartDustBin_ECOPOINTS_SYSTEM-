const mongoose = require('mongoose');
require('dotenv').config();
const https = require('https');

function getPublicIP() {
    return new Promise((resolve, reject) => {
        https.get('https://api.ipify.org', (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve(data));
        }).on('error', (err) => reject(err));
    });
}

async function diagnostic() {
    console.log("--- MongoDB Atlas Diagnostic Tool ---");
    console.log("Checking environment...");
    
    if (!process.env.MONGODB_URI) {
        console.error("ERROR: MONGODB_URI is not defined in your .env file.");
        return;
    }

    try {
        console.log("Detecting your public IP address...");
        const ip = await getPublicIP();
        console.log(`Your Current Public IP: ${ip}`);
        console.log("\nACTION REQUIRED: Ensure the IP above is added to your MongoDB Atlas Network Access whitelist.");
        console.log("Visit: https://cloud.mongodb.com -> Network Access -> Add IP Address");
    } catch (err) {
        console.log("Note: Could not automatically detect public IP. (Is internet connected?)");
    }

    console.log("\nAttempting to connect to MongoDB Atlas...");
    try {
        // Use a shorter timeout for the diagnostic
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000
        });
        console.log("SUCCESS: Connected to MongoDB Atlas successfully!");
        await mongoose.disconnect();
    } catch (err) {
        console.error("\nCONNECTION FAILED:");
        console.error(err.message);
        
        if (err.message.includes("is not whitelisted") || err.name === 'MongooseServerSelectionError') {
            console.log("\nPOSSIBLE CAUSE: Your IP is not whitelisted in the Atlas dashboard.");
            console.log("Visit: https://cloud.mongodb.com/ v2 -> Network Access -> Add IP Address");
            console.log("Consider adding '0.0.0.0/0' temporarily to allow access from everywhere if you're traveling.");
        }
    }
}

diagnostic();
