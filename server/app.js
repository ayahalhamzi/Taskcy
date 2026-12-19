import bcrypt from "bcrypt"
import cors from "cors"
import express from "express"
import fs from "node:fs"
import mongoose from "mongoose"
import path from "node:path"
import categoryModel from "./models/category.js"
import placeModel from "./models/place.js"
import taskModel from "./models/task.js"
import userModel from "./models/user.js"
import {
    decorateTask,
    nearbyPlaces,
    taskStats,
    toDateString,
    validateCategory,
    validateCoords,
    validatePlace,
    validateTask,
    validateUser
} from "./logic.js"

const TaskcyApp = new express()

TaskcyApp.use(express.json({ limit: "100kb" }))
TaskcyApp.use(cors())

const todayNow = () => new Date().toLocaleDateString("en-CA")
const hasErrors = (errors) => Object.keys(errors).length > 0
const fail = (res, status, message, errors = {}) => res.status(status).send({ message, errors })
const badId = (id) => !mongoose.isValidObjectId(id)

// dueDate is stored as a Date but sent to the client as YYYY-MM-DD, plus the calculated fields
const toClientTask = (task) => {
    const t = task.toObject ? task.toObject() : task
    return decorateTask({ ...t, dueDate: toDateString(t.dueDate) }, todayNow())
}

// business rule: category must exist, not be archived and not be over its limit of pending tasks
const checkCategory = async (email, categoryName, excludeTaskId) => {
    if (!categoryName) return null
    const cat = await categoryModel.findOne({ name: new RegExp(`^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") })
    if (!cat) return "Category does not exist"
    if (cat.isArchived) return "Category is archived"
    const filter = { email, category: cat.name, status: "pending" }
    if (excludeTaskId) filter._id = { $ne: excludeTaskId }
    const open = await taskModel.countDocuments(filter)
    if (open >= cat.taskLimit) return `Category "${cat.name}" already has its limit of ${cat.taskLimit} pending tasks`
    return null
}


/* ---------------- USERS ---------------- */

TaskcyApp.get("/allUsers", async (req, res) => {
    try {
        const myResult = await userModel.find({}, { password: 0 })
        res.send(myResult)
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.post("/addUser", async (req, res) => {
    try {
        const { errors, value } = validateUser(req.body)
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        const myResult = await userModel.findOne({ email: value.email })
        if (myResult) {
            fail(res, 409, "User already exist!")
        } else {
            const encryptedPassword = await bcrypt.hash(value.password, 10)
            const newUser = { ...value, password: encryptedPassword }
            await userModel.create(newUser)
            res.status(201).send("New User Added!")
        }
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.put("/updateUser/:email", async (req, res) => {
    try {
        const { errors, value } = validateUser(req.body, { partial: true })
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        if (value.password) value.password = await bcrypt.hash(value.password, 10)
        const myResult = await userModel.findOneAndUpdate({ email: req.params.email }, value, { new: true })
        if (myResult) {
            const { password, ...safeUser } = myResult.toObject()
            res.send(safeUser)
        } else {
            fail(res, 404, "User not found!")
        }
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.post("/userLogin", async (req, res) => {
    try {
        const myResult = await userModel.findOne({ email: String(req.body.email || "").trim().toLowerCase() })
        if (myResult) {
            const chkPassword = await bcrypt.compare(String(req.body.password || ""), myResult.password)
            if (chkPassword) {
                const { password, ...safeUser } = myResult.toObject()
                res.send(safeUser)
            } else {
                fail(res, 401, "Login Failed !")
            }
        } else {
            fail(res, 401, "Invalid User !")
        }
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


/* ---------------- TASKS ---------------- */

TaskcyApp.get("/allTasks/:email", async (req, res) => {
    try {
        const myResult = await taskModel.find({ email: req.params.email }).sort({ createdAt: 1 })
        res.send(myResult.map(toClientTask))
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.get("/taskStats/:email", async (req, res) => {
    try {
        const myResult = await taskModel.find({ email: req.params.email })
        const tasks = myResult.map((t) => ({ ...t.toObject(), dueDate: toDateString(t.dueDate) }))
        res.send(taskStats(tasks, todayNow()))
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.post("/addTask", async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase()
        if (!email) return fail(res, 400, "Validation failed", { email: "Email is required" })
        const { errors, value } = validateTask(req.body, { isCreate: true, today: todayNow() })
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        const catError = await checkCategory(email, value.category)
        if (catError) return fail(res, 409, catError, { category: catError })
        const newTask = {
            ...value,
            email,
            dueDate: new Date(value.dueDate + "T00:00:00Z"),
            completedAt: value.status === "completed" ? new Date() : null
        }
        const myResult = await taskModel.create(newTask)
        res.status(201).send(toClientTask(myResult))
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.put("/updateTask/:taskId", async (req, res) => {
    try {
        if (badId(req.params.taskId)) return fail(res, 404, "Task not found!")
        const existing = await taskModel.findOne({ _id: req.params.taskId, email: req.body.email })
        if (!existing) return fail(res, 404, "Task not found!")
        const { errors, value } = validateTask(req.body, { partial: true, today: todayNow() })
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        if (value.category && value.category !== existing.category) {
            const catError = await checkCategory(existing.email, value.category, existing._id)
            if (catError) return fail(res, 409, catError, { category: catError })
        }
        // business logic: completedAt follows the status
        const nextStatus = value.status ?? existing.status
        if (nextStatus === "completed" && existing.status !== "completed") value.completedAt = new Date()
        if (nextStatus === "pending") value.completedAt = null
        if (value.dueDate) value.dueDate = new Date(value.dueDate + "T00:00:00Z")
        const myResult = await taskModel.findByIdAndUpdate(existing._id, value, { new: true })
        res.send(toClientTask(myResult))
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.put("/toggleTask/:taskId", async (req, res) => {
    try {
        if (badId(req.params.taskId)) return fail(res, 404, "Task not found!")
        const existing = await taskModel.findOne({ _id: req.params.taskId, email: req.body.email })
        if (!existing) return fail(res, 404, "Task not found!")
        const completing = existing.status !== "completed"
        const myResult = await taskModel.findByIdAndUpdate(
            existing._id,
            { status: completing ? "completed" : "pending", completedAt: completing ? new Date() : null },
            { new: true }
        )
        res.send(toClientTask(myResult))
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.delete("/deleteTask/:taskId", async (req, res) => {
    try {
        if (badId(req.params.taskId)) return fail(res, 404, "Task not found!")
        const myResult = await taskModel.findOneAndDelete({ _id: req.params.taskId, email: req.query.email })
        if (myResult) {
            res.send({ id: String(myResult._id) })
        } else {
            fail(res, 404, "Task not found!")
        }
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


/* ---------------- CATEGORIES ---------------- */

TaskcyApp.get("/allCategories", async (req, res) => {
    try {
        const myResult = await categoryModel.find().sort({ createdAt: 1 })
        res.send(myResult)
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.post("/addCategory", async (req, res) => {
    try {
        const { errors, value } = validateCategory(req.body)
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        const dup = await categoryModel.findOne({ name: new RegExp(`^${value.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") })
        if (dup) return fail(res, 409, "A category with this name already exists", { name: "Name already used" })
        const myResult = await categoryModel.create(value)
        res.status(201).send(myResult)
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.put("/updateCategory/:categoryId", async (req, res) => {
    try {
        if (badId(req.params.categoryId)) return fail(res, 404, "Category not found!")
        const existing = await categoryModel.findById(req.params.categoryId)
        if (!existing) return fail(res, 404, "Category not found!")
        const { errors, value } = validateCategory(req.body, { partial: true })
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        if (value.name && value.name.toLowerCase() !== existing.name.toLowerCase()) {
            const dup = await categoryModel.findOne({ name: new RegExp(`^${value.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") })
            if (dup) return fail(res, 409, "A category with this name already exists", { name: "Name already used" })
        }
        const myResult = await categoryModel.findByIdAndUpdate(existing._id, value, { new: true })
        if (value.name && value.name !== existing.name) {
            await taskModel.updateMany({ category: existing.name }, { category: value.name })
        }
        res.send(myResult)
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.delete("/deleteCategory/:categoryId", async (req, res) => {
    try {
        if (badId(req.params.categoryId)) return fail(res, 404, "Category not found!")
        const existing = await categoryModel.findById(req.params.categoryId)
        if (!existing) return fail(res, 404, "Category not found!")
        if (await taskModel.exists({ category: existing.name })) {
            return fail(res, 409, "Cannot delete a category that still has tasks")
        }
        await categoryModel.findByIdAndDelete(existing._id)
        res.send({ id: String(existing._id) })
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


/* ---------------- PLACES + LOCATION BASED SERVICE ---------------- */

TaskcyApp.get("/allPlaces", async (req, res) => {
    try {
        const myResult = await placeModel.find()
        res.send(myResult)
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


// real coordinates come from the browser's Geolocation API; distance is calculated here (haversine)
TaskcyApp.get("/nearbyPlaces", async (req, res) => {
    try {
        const coords = validateCoords(req.query.lat, req.query.lng)
        if (coords.error) return fail(res, 400, coords.error)
        const radius = req.query.radiusKm === undefined ? 50 : Number(req.query.radiusKm)
        if (!Number.isFinite(radius) || radius <= 0 || radius > 20000) return fail(res, 400, "radiusKm must be a positive number")
        const myResult = await placeModel.find().lean()
        const places = myResult.map((p) => ({ ...p, id: String(p._id) }))
        res.send(nearbyPlaces(places, coords.lat, coords.lng, radius))
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.post("/addPlace", async (req, res) => {
    try {
        const { errors, value } = validatePlace(req.body)
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        const myResult = await placeModel.create(value)
        res.status(201).send(myResult)
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.put("/updatePlace/:placeId", async (req, res) => {
    try {
        if (badId(req.params.placeId)) return fail(res, 404, "Place not found!")
        const { errors, value } = validatePlace(req.body, { partial: true })
        if (hasErrors(errors)) return fail(res, 400, "Validation failed", errors)
        const myResult = await placeModel.findByIdAndUpdate(req.params.placeId, value, { new: true })
        if (myResult) {
            res.send(myResult)
        } else {
            fail(res, 404, "Place not found!")
        }
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


TaskcyApp.delete("/deletePlace/:placeId", async (req, res) => {
    try {
        if (badId(req.params.placeId)) return fail(res, 404, "Place not found!")
        const myResult = await placeModel.findByIdAndDelete(req.params.placeId)
        if (myResult) {
            res.send({ id: String(myResult._id) })
        } else {
            fail(res, 404, "Place not found!")
        }
    } catch (err) {
        console.log(err)
        fail(res, 500, "Server error")
    }
})


/* ---------------- built client (Docker / production) ---------------- */

const clientDir = process.env.CLIENT_DIR
if (clientDir && fs.existsSync(clientDir)) {
    TaskcyApp.use(express.static(clientDir))
    TaskcyApp.get(/.*/, (req, res) => res.sendFile(path.resolve(clientDir, "index.html")))
}

// eslint-disable-next-line no-unused-vars
TaskcyApp.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return fail(res, 400, "Malformed JSON body")
    console.log(err)
    fail(res, 500, "Server error")
})

export default TaskcyApp
