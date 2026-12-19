import dotenv from "dotenv/config"
import mongoose from "mongoose"
import TaskcyApp from "./app.js"

const mongoUrl = process.env.MONGO_URI ||
    `mongodb+srv://${encodeURIComponent(process.env.DB_USER)}:${encodeURIComponent(process.env.DB_PASS)}@${String(process.env.DB_CLUSTER).trim()}/${process.env.DB}`

console.log("Connecting to:", mongoUrl.replace(/\/\/[^@]*@/, "//****@"))

try {
    await mongoose.connect(mongoUrl, { serverSelectionTimeoutMS: 8000 })
    console.log("Database connected !")
    TaskcyApp.listen(process.env.PORT || 5000, () => console.log("Server running at port " + (process.env.PORT || 5000)))
} catch (err) {
    console.log("DATABASE CONNECTION FAILED:", err.message)
    process.exit(1)
}
