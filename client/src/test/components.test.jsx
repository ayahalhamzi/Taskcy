import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axios from "axios"
import { describe, expect, it, vi } from "vitest"
import Header from "../components/Header.jsx"
import TaskForm from "../components/TaskForm.jsx"
import TaskList from "../components/TaskList.jsx"
import { fetchTasks } from "../features/taskSlice.jsx"
import { loggedIn, makeTask, renderWithStore } from "./helpers.jsx"

vi.mock("axios")

const withTasks = (tasks) => async (store) => {
    axios.get.mockResolvedValue({ data: tasks })
    await store.dispatch(fetchTasks("sara@gmail.com"))
}

describe("TaskForm", () => {
    it("shows client-side errors and does NOT call the API when the form is invalid", async () => {
        const user = userEvent.setup()
        renderWithStore(<TaskForm mode="create" onClose={() => {}} />, { preloaded: (s) => s.dispatch(loggedIn) })
        await user.click(screen.getByRole("button", { name: /save task/i }))
        expect(await screen.findByText("Title cannot be blank")).toBeInTheDocument()
        expect(screen.getByText("Please choose a due date!")).toBeInTheDocument()
        expect(axios.post).not.toHaveBeenCalled()
    })

    it("sends every control (text, date, dropdown, radio, checkbox) and the owner email to the API", async () => {
        const user = userEvent.setup()
        const onClose = vi.fn()
        axios.post.mockResolvedValue({ data: makeTask({ title: "Essay" }) })
        renderWithStore(<TaskForm mode="create" onClose={onClose} />, {
            preloaded: (s) => {
                s.dispatch(loggedIn)
                s.dispatch({ type: "categorySlice/fetchCategories/fulfilled", payload: [{ _id: "c1", name: "Exams", isArchived: false }] })
            }
        })
        await user.type(screen.getByLabelText("Task Title"), "  Essay ")
        await user.type(screen.getByLabelText("Due Date"), "2099-05-01")
        await user.selectOptions(screen.getByLabelText("Category"), "Exams")
        await user.click(screen.getByLabelText(/low/i))
        await user.click(screen.getByLabelText(/remind me/i))
        await user.click(screen.getByRole("button", { name: /save task/i }))

        await waitFor(() => expect(onClose).toHaveBeenCalled())
        expect(axios.post).toHaveBeenCalledWith(
            expect.stringContaining("/addTask"),
            expect.objectContaining({
                email: "sara@gmail.com",
                title: "Essay",
                dueDate: "2099-05-01",
                category: "Exams",
                priority: "low",
                reminder: true
            })
        )
    })

    it("displays a server-side error and keeps the modal open", async () => {
        const user = userEvent.setup()
        const onClose = vi.fn()
        axios.post.mockRejectedValue({
            response: { data: { message: "Category is archived", errors: { category: "Category is archived" } } }
        })
        renderWithStore(<TaskForm mode="create" onClose={onClose} />, { preloaded: (s) => s.dispatch(loggedIn) })
        await user.type(screen.getByLabelText("Task Title"), "Essay")
        await user.type(screen.getByLabelText("Due Date"), "2099-05-01")
        await user.click(screen.getByRole("button", { name: /save task/i }))
        expect((await screen.findAllByText("Category is archived")).length).toBeGreaterThan(0)
        expect(onClose).not.toHaveBeenCalled()
    })
})

describe("TaskList + navigation bar search", () => {
    it("filters the visible tasks by the text typed in the navbar", async () => {
        const user = userEvent.setup()
        const tasks = [makeTask({ _id: "1", title: "Project report" }), makeTask({ _id: "2", title: "Buy stationery" })]
        renderWithStore(
            <>
                <Header />
                <TaskList filter="all" onOpen={() => {}} onEdit={() => {}} />
            </>,
            { preloaded: withTasks(tasks) }
        )
        expect(await screen.findByText("Buy stationery")).toBeInTheDocument()
        await user.type(screen.getByRole("searchbox", { name: /search tasks/i }), "report")
        expect(screen.getByText("Project report")).toBeInTheDocument()
        expect(screen.queryByText("Buy stationery")).not.toBeInTheDocument()
    })

    it("only lists overdue tasks in the overdue filter, most urgent first", async () => {
        const tasks = [
            makeTask({ _id: "1", title: "Late small", overdue: true, urgencyScore: 40 }),
            makeTask({ _id: "2", title: "On time", overdue: false }),
            makeTask({ _id: "3", title: "Late big", overdue: true, urgencyScore: 62 })
        ]
        renderWithStore(<TaskList filter="overdue" onOpen={() => {}} onEdit={() => {}} />, { preloaded: withTasks(tasks) })
        await screen.findByText("Late big")
        expect(screen.queryByText("On time")).not.toBeInTheDocument()
        expect(screen.getAllByText(/^Late/).map((n) => n.textContent)).toEqual(["Late big", "Late small"])
    })
})
