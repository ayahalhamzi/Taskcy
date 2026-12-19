import moment from "moment"

export const priorities = ["high", "medium", "low"]

export const priorityColor = {
    high: "danger",
    medium: "warning",
    low: "success"
}

export const priorityProgress = {
    high: 35,
    medium: 65,
    low: 82
}

export const todayDate = moment().format("YYYY-MM-DD")

// the server calculates `overdue` for every task; fall back to a local check for plain objects
export const isOverdue = (task) => {
    return task.overdue ?? (task.status === "pending" && task.dueDate < todayDate)
}

export const getCounts = (tasks) => {
    return {
        all: tasks.length,
        pending: tasks.filter((task) => task.status === "pending" && !isOverdue(task)).length,
        completed: tasks.filter((task) => task.status === "completed").length,
        overdue: tasks.filter((task) => isOverdue(task)).length
    }
}

// message to show from a failed axios call: { message, errors }
export const getError = (err) => ({
    message: err.response?.data?.message || err.response?.data || err.message || "Something went wrong",
    errors: err.response?.data?.errors || {}
})
