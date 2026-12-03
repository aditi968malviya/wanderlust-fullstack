if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing  = require("../models/listing.js");
const User     = require("../models/user.js");

const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/wanderlust";

main()
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
        process.exit(1);
    });

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await Listing.deleteMany({});

    // Use first existing user, or create a default seed admin
    let user = await User.findOne({});
    if (!user) {
        user = new User({ email: "admin@wanderlust.com", username: "admin" });
        user = await User.register(user, "admin123");
        console.log("Created seed user: admin");
    }

    const data = initData.data.map((obj) => ({ ...obj, owner: user._id }));
    await Listing.insertMany(data);
    console.log(`✔  Seeded ${data.length} listings with owner: ${user.username}`);
    await mongoose.connection.close();
};

initDB();