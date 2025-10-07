import mongoose from "mongoose";
import { DB_URI, NODE_ENV } from "../Config/env.js";

// import your models here (add more as you create them)
import User from "../models/userModel.js";
import Subscription from "../models/subscriptionModel.js";
import TraderProfile from "../models/traderModel.js";
import Post from "../models/postModel.js";
if (!DB_URI) {
    throw new Error("DB_URI is not defined");
}

const connectToDatabase = async () => {
    try {
        // connect with recommended options
        await mongoose.connect(DB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            autoIndex: NODE_ENV !== "production", // only auto index in dev
        });
        console.log(` Connected to MongoDB in ${NODE_ENV} mode`);
        console.log(`Database: ${mongoose.connection.name}`);
        // AUTO-SYNC INDEXES
        console.log("🔄 Syncing model indexes...");
        await Promise.all([
            User.syncIndexes(), // add other models here later, e.g., Session.syncIndexes()
        ]);
        console.log("✅ Indexes synced successfully");

        //  List all collections and their indexes
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log("🗂  Collections and Indexes:");
        for (const coll of collections) {
            const collection = mongoose.connection.db.collection(coll.name);
            const indexes = await collection.indexes();
            console.log(`   • ${coll.name}:`);
            indexes.forEach((idx) => {
                console.log(`      → ${idx.name} : ${JSON.stringify(idx.key)}`);
            });
        }

        // Graceful shutdown & event handlers
        mongoose.connection.on("disconnected", () => {
            console.warn("⚠️ MongoDB disconnected");
        });

        mongoose.connection.on("error", (err) => {
            console.error(" MongoDB error:", err);
        });
    } catch (error) {
        console.error(" Error connecting to MongoDB:", error.message);
        process.exit(1);
    }
};

export default connectToDatabase;
