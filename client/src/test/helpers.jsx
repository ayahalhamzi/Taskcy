import { render } from "@testing-library/react"
import { Provider } from "react-redux"
import { MemoryRouter } from "react-router-dom"
import { makeStore } from "../store/taskcyStore.jsx"

export const makeTask = (over = {}) => ({
    _id: "t1",
    email: "sara@gmail.com",
    title: "Project report",
    description: "Prepare it",
    dueDate: "2099-01-01",
    priority: "high",
    status: "pending",
    category: "",
    estimatedHours: 2,
    reminder: false,
    overdue: false,
    daysLeft: 10,
    urgencyScore: 40,
    ...over
})

export const loggedIn = { type: "userSlice/loginUser/fulfilled", payload: { email: "sara@gmail.com", username: "Sara", profilepic: "" } }

// renders inside a Redux store (optionally pre-filled) and a router
export function renderWithStore(ui, { preloaded } = {}) {
    const store = makeStore()
    if (preloaded) preloaded(store)
    return {
        store,
        ...render(
            <Provider store={store}>
                <MemoryRouter>{ui}</MemoryRouter>
            </Provider>
        )
    }
}
