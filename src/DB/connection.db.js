import mongoose from "mongoose";

export default function checkDBConnection() {
    mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 })
        .then(() => console.log("✅ DB is connected"))
        .catch((error) => {
            console.error("❌ Error connecting to DB:", error);
        });
}
