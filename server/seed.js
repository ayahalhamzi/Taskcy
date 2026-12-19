import dotenv from "dotenv/config"
import bcrypt from "bcrypt"
import mongoose from "mongoose"
import categoryModel from "./models/category.js"
import placeModel from "./models/place.js"
import taskModel from "./models/task.js"
import userModel from "./models/user.js"
import * as seed from "./seedData.js"

// `npm run seed` wipes the four collections and fills them with demo data
const mongoUrl = process.env.MONGO_URI ||
    `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_CLUSTER}/${process.env.DB}`

try {
    await mongoose.connect(mongoUrl)
    await Promise.all([userModel.deleteMany({}), taskModel.deleteMany({}), categoryModel.deleteMany({}), placeModel.deleteMany({})])
    await userModel.create({ ...seed.demoUser, password: await bcrypt.hash(seed.demoUser.password, 10) })
    await categoryModel.insertMany(seed.categories())
    await taskModel.insertMany(seed.tasks(seed.demoUser.email))
    await placeModel.insertMany(seed.places())
    console.log(`Seeded. Login with ${seed.demoUser.email} / ${seed.demoUser.password}`)
} catch (err) {
    console.log(err)
} finally {
    await mongoose.disconnect()
}
