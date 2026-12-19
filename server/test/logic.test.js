import assert from "node:assert/strict"
import { test } from "node:test"
import {
    decorateTask,
    haversineKm,
    nearbyPlaces,
    taskStats,
    urgencyScore,
    validateCategory,
    validatePlace,
    validateTask
} from "../logic.js"

const TODAY = "2026-12-15"

test("validateTask rejects blank title, long text, bad date and past due date on create", () => {
    const { errors } = validateTask(
        { title: "   ", description: "x".repeat(1001), dueDate: "2026-02-30" },
        { isCreate: true, today: TODAY }
    )
    assert.ok(errors.title && errors.description && errors.dueDate)
    const past = validateTask({ title: "A", dueDate: "2026-12-01" }, { isCreate: true, today: TODAY })
    assert.match(past.errors.dueDate, /past/)
})

test("validateTask trims and applies defaults for a valid task", () => {
    const { errors, value } = validateTask({ title: "  Essay ", dueDate: "2026-12-20" }, { isCreate: true, today: TODAY })
    assert.deepEqual(errors, {})
    assert.equal(value.title, "Essay")
    assert.equal(value.priority, "medium")
    assert.equal(value.status, "pending")
    assert.equal(value.reminder, false)
})

test("validateTask rejects wrong types for priority, hours and reminder", () => {
    const { errors } = validateTask(
        { title: "A", dueDate: TODAY, priority: "urgent", estimatedHours: -1, reminder: "yes" },
        { today: TODAY }
    )
    assert.ok(errors.priority && errors.estimatedHours && errors.reminder)
})

test("urgencyScore ranks overdue/high-priority work above distant low-priority work", () => {
    const overdueHigh = urgencyScore({ dueDate: "2026-12-10", priority: "high", status: "pending", estimatedHours: 2 }, TODAY)
    const farLow = urgencyScore({ dueDate: "2027-02-01", priority: "low", status: "pending", estimatedHours: 2 }, TODAY)
    assert.equal(overdueHigh, 62) // 30 + 30 + 2
    assert.equal(farLow, 12) // 10 + 0 + 2
    assert.equal(urgencyScore({ dueDate: TODAY, priority: "high", status: "completed" }, TODAY), 0)
})

test("decorateTask and taskStats compute overdue, completion rate and remaining hours", () => {
    const tasks = [
        { dueDate: "2026-12-10", priority: "high", status: "pending", estimatedHours: 2 },
        { dueDate: "2026-12-20", priority: "low", status: "pending", estimatedHours: 3 },
        { dueDate: "2026-12-01", priority: "medium", status: "completed", estimatedHours: 1 }
    ]
    assert.equal(decorateTask(tasks[0], TODAY).overdue, true)
    assert.equal(decorateTask(tasks[2], TODAY).overdue, false)
    const s = taskStats(tasks, TODAY)
    assert.deepEqual([s.total, s.pending, s.completed, s.overdue, s.completionRate, s.hoursRemaining], [3, 1, 1, 1, 33, 5])
})

test("haversineKm gives realistic distances", () => {
    assert.equal(haversineKm(23.6, 58.4, 23.6, 58.4), 0)
    const d = haversineKm(23.5886, 58.1693, 23.605, 58.425) // SQU -> Qurum
    assert.ok(d > 24 && d < 30, `got ${d}`)
})

test("nearbyPlaces filters by radius and sorts nearest first", () => {
    const places = [
        { name: "Far", lat: 24.5, lng: 58.4 },
        { name: "Near", lat: 23.601, lng: 58.401 },
        { name: "Mid", lat: 23.65, lng: 58.45 }
    ]
    const r = nearbyPlaces(places, 23.6, 58.4, 20)
    assert.deepEqual(
        r.map((p) => p.name),
        ["Near", "Mid"]
    )
    assert.ok(r[0].distanceKm < r[1].distanceKm)
})

test("validateCategory and validatePlace enforce ranges", () => {
    assert.ok(validateCategory({ name: "", taskLimit: 0 }).errors.name)
    assert.ok(validateCategory({ name: "X", taskLimit: 0 }).errors.taskLimit)
    const p = validatePlace({ name: "P", type: "beach", lat: 91, lng: 200, rating: 9 }).errors
    assert.ok(p.type && p.lat && p.lng && p.rating)
})

import { validateUser } from "../logic.js"

test("validateUser checks email, username and password length", () => {
    assert.ok(validateUser({ email: "x", username: "", password: "1" }).errors.email)
    const ok = validateUser({ email: " Sara@Gmail.com ", username: " Sara ", password: "secret1" })
    assert.deepEqual(ok.errors, {})
    assert.equal(ok.value.email, "sara@gmail.com")
    assert.equal(ok.value.username, "Sara")
})
