import axios from "axios"
import { describe, expect, it, vi } from "vitest"
import { makeStore } from "../store/taskcyStore.jsx"
import { addTask, deleteTask, fetchTasks, toggleTask } from "../features/taskSlice.jsx"
import { makeTask } from "./helpers.jsx"

vi.mock("axios")

describe("task slice (async Redux state)", () => {
    it("goes loading -> success and stores the tasks returned by the API", async () => {
        axios.get.mockResolvedValue({ data: [makeTask(), makeTask({ _id: "t2", title: "Quiz" })] })
        const store = makeStore()
        const promise = store.dispatch(fetchTasks("sara@gmail.com"))
        expect(store.getState().task.isLoading).toBe(true)
        await promise
        expect(store.getState().task.isLoading).toBe(false)
        expect(store.getState().task.allTasks).toHaveLength(2)
        expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("/allTasks/sara@gmail.com"))
    })

    it("keeps the list unchanged and stores the message when the server is unreachable", async () => {
        axios.get.mockRejectedValue({ message: "Network Error" })
        const store = makeStore()
        await store.dispatch(fetchTasks("sara@gmail.com"))
        const state = store.getState().task
        expect(state.isError).toBe(true)
        expect(state.message).toBe("Network Error")
        expect(state.allTasks).toEqual([])
    })

    it("rejects with the server-side field errors and does not add the task", async () => {
        axios.post.mockRejectedValue({ response: { data: { message: "Validation failed", errors: { title: "Title cannot be blank" } } } })
        const store = makeStore()
        const result = await store.dispatch(addTask({ title: "" }))
        expect(result.type).toMatch(/rejected/)
        expect(result.payload.errors.title).toBe("Title cannot be blank")
        expect(store.getState().task.allTasks).toHaveLength(0)
        expect(store.getState().task.isSaving).toBe(false)
    })

    it("replaces only the toggled task and removes a deleted one", async () => {
        const store = makeStore()
        axios.get.mockResolvedValue({ data: [makeTask(), makeTask({ _id: "t2", title: "Quiz" })] })
        await store.dispatch(fetchTasks("sara@gmail.com"))
        axios.put.mockResolvedValue({ data: makeTask({ status: "completed" }) })
        await store.dispatch(toggleTask({ id: "t1", email: "sara@gmail.com" }))
        const [first, second] = store.getState().task.allTasks
        expect(first.status).toBe("completed")
        expect(second.status).toBe("pending")
        axios.delete.mockResolvedValue({ data: { id: "t1" } })
        await store.dispatch(deleteTask({ id: "t1", email: "sara@gmail.com" }))
        expect(store.getState().task.allTasks.map((t) => t._id)).toEqual(["t2"])
    })
})
