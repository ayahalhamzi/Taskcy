import mongoose from "mongoose"

const categorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, maxlength: 50 },
        description: { type: String, default: "" },
        color: { type: String, default: "primary" },
        taskLimit: { type: Number, default: 20, min: 1 },
        isArchived: { type: Boolean, default: false }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const categoryModel = mongoose.model("CategoriesTbl", categorySchema, "CategoriesTbl")

export default categoryModel
