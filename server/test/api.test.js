import assert from "node:assert/strict"
import { test } from "node:test"
import request from "supertest"
import TaskcyApp from "../app.js"

// These requests are rejected by server-side validation BEFORE any database call, so no MongoDB is needed.

test("POST /addTask returns field errors for a blank title and a past due date", async () => {
    const res = await request(TaskcyApp).post("/addTask").send({ email: "a@b.com", title: "  ", dueDate: "2000-01-01" })
    assert.equal(res.status, 400)
    assert.ok(res.body.errors.title)
    assert.match(res.body.errors.dueDate, /past/)
})

test("POST /addTask requires the owner email", async () => {
    const res = await request(TaskcyApp).post("/addTask").send({ title: "Essay", dueDate: "2099-01-01" })
    assert.equal(res.status, 400)
    assert.ok(res.body.errors.email)
})

test("POST /addUser rejects a bad email and a short password", async () => {
    const res = await request(TaskcyApp).post("/addUser").send({ email: "nope", username: "Sara", password: "123" })
    assert.equal(res.status, 400)
    assert.ok(res.body.errors.email && res.body.errors.password)
})

test("GET /nearbyPlaces rejects missing or out-of-range coordinates", async () => {
    assert.equal((await request(TaskcyApp).get("/nearbyPlaces")).status, 400)
    assert.equal((await request(TaskcyApp).get("/nearbyPlaces?lat=999&lng=10")).status, 400)
})

test("POST /addPlace and /addCategory validate input", async () => {
    const place = await request(TaskcyApp).post("/addPlace").send({ name: "X", type: "beach", lat: 100, lng: 0 })
    assert.equal(place.status, 400)
    assert.ok(place.body.errors.type && place.body.errors.lat)
    const cat = await request(TaskcyApp).post("/addCategory").send({ name: "", taskLimit: 0 })
    assert.equal(cat.status, 400)
})

test("malformed JSON gives 400", async () => {
    const res = await request(TaskcyApp).post("/addTask").set("Content-Type", "application/json").send("{bad")
    assert.equal(res.status, 400)
})
