// Pure business logic + server-side validation. No DB access here so it is easy to unit test.

export const PRIORITIES = ["high", "medium", "low"]
export const STATUSES = ["pending", "completed"]
export const PLACE_TYPES = ["library", "cafe", "lab", "study-room"]
const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 }
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export const todayString = () => new Date().toLocaleDateString("en-CA")

export function isValidDateString(s) {
    if (typeof s !== "string" || !DATE_RE.test(s)) return false
    const d = new Date(s + "T00:00:00Z")
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

export const toDateString = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null)

export function daysBetween(fromStr, toStr) {
    return Math.round((new Date(toStr + "T00:00:00Z") - new Date(fromStr + "T00:00:00Z")) / 86400000)
}

const isBlank = (v) => typeof v !== "string" || v.trim() === ""

/** Each validator returns { errors: {field: msg}, value: cleaned }. */
export function validateTask(input, { partial = false, isCreate = false, today = todayString() } = {}) {
    const errors = {}
    const value = {}
    const body = input || {}
    const has = (k) => body[k] !== undefined

    if (!partial || has("title")) {
        if (isBlank(body.title)) errors.title = "Title cannot be blank"
        else if (body.title.trim().length > 100) errors.title = "Title must be 100 characters or fewer"
        else value.title = body.title.trim()
    }
    if (!partial || has("description")) {
        const d = body.description ?? ""
        if (typeof d !== "string") errors.description = "Description must be text"
        else if (d.trim().length > 1000) errors.description = "Description must be 1000 characters or fewer"
        else value.description = d.trim()
    }
    if (!partial || has("dueDate")) {
        if (!isValidDateString(body.dueDate)) errors.dueDate = "Please choose a valid due date (YYYY-MM-DD)"
        else if (isCreate && body.dueDate < today) errors.dueDate = "Due date cannot be in the past"
        else value.dueDate = body.dueDate
    }
    if (!partial || has("priority")) {
        const p = body.priority ?? "medium"
        if (!PRIORITIES.includes(p)) errors.priority = "Priority must be high, medium or low"
        else value.priority = p
    }
    if (!partial || has("status")) {
        const s = body.status ?? "pending"
        if (!STATUSES.includes(s)) errors.status = "Status must be pending or completed"
        else value.status = s
    }
    if (!partial || has("category")) {
        const c = body.category ?? ""
        if (typeof c !== "string" || c.length > 50) errors.category = "Invalid category"
        else value.category = c.trim()
    }
    if (!partial || has("estimatedHours")) {
        const h = body.estimatedHours ?? 1
        const n = Number(h)
        if (h === "" || !Number.isFinite(n) || n < 0 || n > 100)
            errors.estimatedHours = "Estimated hours must be a number between 0 and 100"
        else value.estimatedHours = n
    }
    if (!partial || has("reminder")) {
        const r = body.reminder ?? false
        if (typeof r !== "boolean") errors.reminder = "Reminder must be true or false"
        else value.reminder = r
    }
    return { errors, value }
}

export function validateCategory(input, { partial = false } = {}) {
    const errors = {}
    const value = {}
    const body = input || {}
    const has = (k) => body[k] !== undefined

    if (!partial || has("name")) {
        if (isBlank(body.name)) errors.name = "Name cannot be blank"
        else if (body.name.trim().length > 50) errors.name = "Name must be 50 characters or fewer"
        else value.name = body.name.trim()
    }
    if (!partial || has("description")) {
        const d = body.description ?? ""
        if (typeof d !== "string" || d.length > 300) errors.description = "Description must be text of 300 characters or fewer"
        else value.description = d.trim()
    }
    if (!partial || has("color")) {
        const c = body.color ?? "primary"
        if (!["primary", "success", "warning", "danger", "info", "secondary"].includes(c)) errors.color = "Unknown colour"
        else value.color = c
    }
    if (!partial || has("taskLimit")) {
        const n = Number(body.taskLimit ?? 20)
        if (!Number.isInteger(n) || n < 1 || n > 500) errors.taskLimit = "Task limit must be a whole number from 1 to 500"
        else value.taskLimit = n
    }
    if (!partial || has("isArchived")) {
        const a = body.isArchived ?? false
        if (typeof a !== "boolean") errors.isArchived = "isArchived must be true or false"
        else value.isArchived = a
    }
    return { errors, value }
}

export function validatePlace(input, { partial = false } = {}) {
    const errors = {}
    const value = {}
    const body = input || {}
    const has = (k) => body[k] !== undefined

    if (!partial || has("name")) {
        if (isBlank(body.name)) errors.name = "Name cannot be blank"
        else if (body.name.trim().length > 100) errors.name = "Name must be 100 characters or fewer"
        else value.name = body.name.trim()
    }
    if (!partial || has("address")) {
        const a = body.address ?? ""
        if (typeof a !== "string" || a.length > 200) errors.address = "Address must be text of 200 characters or fewer"
        else value.address = a.trim()
    }
    if (!partial || has("type")) {
        if (!PLACE_TYPES.includes(body.type)) errors.type = "Type must be one of " + PLACE_TYPES.join(", ")
        else value.type = body.type
    }
    if (!partial || has("lat")) {
        const n = Number(body.lat)
        if (body.lat === "" || body.lat == null || !Number.isFinite(n) || n < -90 || n > 90)
            errors.lat = "Latitude must be between -90 and 90"
        else value.lat = n
    }
    if (!partial || has("lng")) {
        const n = Number(body.lng)
        if (body.lng === "" || body.lng == null || !Number.isFinite(n) || n < -180 || n > 180)
            errors.lng = "Longitude must be between -180 and 180"
        else value.lng = n
    }
    if (!partial || has("rating")) {
        const n = Number(body.rating ?? 0)
        if (!Number.isFinite(n) || n < 0 || n > 5) errors.rating = "Rating must be between 0 and 5"
        else value.rating = n
    }
    if (!partial || has("hasWifi")) {
        const w = body.hasWifi ?? false
        if (typeof w !== "boolean") errors.hasWifi = "hasWifi must be true or false"
        else value.hasWifi = w
    }
    return { errors, value }
}

/** Business logic: derived fields calculated on the server before sending / storing. */
export function urgencyScore(task, today = todayString()) {
    const daysLeft = daysBetween(today, task.dueDate)
    if (task.status === "completed") return 0
    const timePressure = daysLeft < 0 ? 30 : Math.max(0, 14 - daysLeft)
    const effort = Math.min(Number(task.estimatedHours) || 0, 10)
    return PRIORITY_WEIGHT[task.priority] * 10 + timePressure + effort
}

export function decorateTask(task, today = todayString()) {
    const overdue = task.status === "pending" && task.dueDate < today
    return {
        ...task,
        overdue,
        daysLeft: daysBetween(today, task.dueDate),
        urgencyScore: urgencyScore(task, today)
    }
}

export function taskStats(tasks, today = todayString()) {
    const decorated = tasks.map((t) => decorateTask(t, today))
    const completed = decorated.filter((t) => t.status === "completed").length
    const overdue = decorated.filter((t) => t.overdue).length
    const pending = decorated.filter((t) => t.status === "pending" && !t.overdue).length
    const total = decorated.length
    return {
        total,
        pending,
        completed,
        overdue,
        completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
        hoursRemaining: decorated.filter((t) => t.status === "pending").reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0),
        byPriority: PRIORITIES.reduce((acc, p) => {
            acc[p] = decorated.filter((t) => t.priority === p && t.status === "pending").length
            return acc
        }, {})
    }
}

/** Great-circle distance in km (haversine). */
export function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371
    const rad = (d) => (d * Math.PI) / 180
    const dLat = rad(lat2 - lat1)
    const dLng = rad(lng2 - lng1)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2
    return 2 * R * Math.asin(Math.sqrt(a))
}

export function validateCoords(lat, lng) {
    const la = Number(lat)
    const ln = Number(lng)
    if (lat === undefined || lng === undefined || lat === "" || lng === "") return { error: "lat and lng are required" }
    if (!Number.isFinite(la) || la < -90 || la > 90) return { error: "lat must be between -90 and 90" }
    if (!Number.isFinite(ln) || ln < -180 || ln > 180) return { error: "lng must be between -180 and 180" }
    return { lat: la, lng: ln }
}

export function nearbyPlaces(places, lat, lng, radiusKm = 50) {
    return places
        .map((p) => ({ ...p, distanceKm: Math.round(haversineKm(lat, lng, p.lat, p.lng) * 100) / 100 }))
        .filter((p) => p.distanceKm <= radiusKm)
        .sort((a, b) => a.distanceKm - b.distanceKm)
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateUser(input, { partial = false } = {}) {
    const errors = {}
    const value = {}
    const body = input || {}
    const has = (k) => body[k] !== undefined

    if (!partial) {
        if (typeof body.email !== "string" || !EMAIL_RE.test(body.email.trim())) errors.email = "Enter a valid email address"
        else value.email = body.email.trim().toLowerCase()
    }
    if (!partial || has("username")) {
        if (isBlank(body.username)) errors.username = "Username cannot be blank"
        else if (body.username.trim().length > 30) errors.username = "Username must be 30 characters or fewer"
        else value.username = body.username.trim()
    }
    if (!partial || has("password")) {
        if (typeof body.password !== "string" || body.password.length < 6) errors.password = "Password must be at least 6 characters"
        else value.password = body.password
    }
    if (has("profilepic")) {
        if (typeof body.profilepic !== "string" || body.profilepic.length > 500) errors.profilepic = "Invalid picture link"
        else if (body.profilepic.trim()) value.profilepic = body.profilepic.trim()
    }
    return { errors, value }
}
