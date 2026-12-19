import mongoose from "mongoose"

const taskSchema = new mongoose.Schema(
    {
        email: { type: String, required: true },
        title: { type: String, required: true, maxlength: 100 },
        description: { type: String, default: "", maxlength: 1000 },
        dueDate: { type: Date, required: true },
        priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
        status: { type: String, enum: ["pending", "completed"], default: "pending" },
        category: { type: String, default: "" },
        estimatedHours: { type: Number, default: 1, min: 0, max: 100 },
        reminder: { type: Boolean, default: false },
        completedAt: { type: Date, default: null }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const taskModel = mongoose.model("TasksTbl", taskSchema, "TasksTbl")

export default taskModel
