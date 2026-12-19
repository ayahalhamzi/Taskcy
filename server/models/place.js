import mongoose from "mongoose"

const placeSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, maxlength: 100 },
        address: { type: String, default: "" },
        type: { type: String, enum: ["library", "cafe", "lab", "study-room"], required: true },
        lat: { type: Number, required: true, min: -90, max: 90 },
        lng: { type: Number, required: true, min: -180, max: 180 },
        rating: { type: Number, default: 0, min: 0, max: 5 },
        hasWifi: { type: Boolean, default: false }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const placeModel = mongoose.model("PlacesTbl", placeSchema, "PlacesTbl")

export default placeModel
