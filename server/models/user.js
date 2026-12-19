import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
    {
        email: { type: String, required: true },
        password: { type: String, required: true },
        username: { type: String, required: true },
        profilepic: { type: String, default: "https://cdn-icons-png.flaticon.com/512/6596/6596121.png" }
    },
    {
        versionKey: false
    }
)

const userModel = mongoose.model("UsersTbl", userSchema, "UsersTbl")

export default userModel
