import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axios from "axios"
import { describe, expect, it, vi } from "vitest"
import Login from "../components/Login.jsx"
import { loginUser } from "../features/userSlice.jsx"
import { makeStore } from "../store/taskcyStore.jsx"
import { renderWithStore } from "./helpers.jsx"

vi.mock("axios")

describe("login", () => {
    it("stores the logged in user on success and the message on failure", async () => {
        const store = makeStore()
        axios.post.mockRejectedValueOnce({ response: { data: { message: "Login Failed !" } } })
        await store.dispatch(loginUser({ email: "sara@gmail.com", password: "wrong" }))
        expect(store.getState().user.isError).toBe(true)
        expect(store.getState().user.message).toBe("Login Failed !")
        expect(store.getState().user.currentUser.email).toBeUndefined()

        axios.post.mockResolvedValueOnce({ data: { email: "sara@gmail.com", username: "Sara" } })
        await store.dispatch(loginUser({ email: "sara@gmail.com", password: "Sara@123" }))
        expect(store.getState().user.currentUser.username).toBe("Sara")
    })

    it("form blocks an invalid email / empty password and never calls the API", async () => {
        const user = userEvent.setup()
        renderWithStore(<Login />)
        await user.type(screen.getByLabelText("Email"), "not-an-email")
        await user.click(screen.getByRole("button", { name: /login/i }))
        expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument()
        expect(screen.getByText("Password is required")).toBeInTheDocument()
        expect(axios.post).not.toHaveBeenCalled()
    })
})
