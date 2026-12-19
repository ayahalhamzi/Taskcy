import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"
import { API } from "../config.js"
import { getError } from "../helpers.js"

const savedUser = () => {
    try {
        return JSON.parse(sessionStorage.getItem("taskcyUser")) || {}
    } catch {
        return {}
    }
}

const saveUser = (user) => {
    try {
        if (user && user.email) sessionStorage.setItem("taskcyUser", JSON.stringify(user))
        else sessionStorage.removeItem("taskcyUser")
    } catch {
        // storage can be blocked; the app still works without it
    }
}

const initialState = {
    currentUser: savedUser(), // current user details from the collection
    message: null, // message or server response message if any
    isLoading: false,
    isError: false,
    isSuccess: false
}

export const registerUser = createAsyncThunk("userSlice/registerUser", async (userData, { rejectWithValue }) => {
    try {
        const response = await axios.post(`${API}/addUser`, userData)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const loginUser = createAsyncThunk("userSlice/loginUser", async (userData, { rejectWithValue }) => {
    try {
        const response = await axios.post(`${API}/userLogin`, userData)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const updateUser = createAsyncThunk("userSlice/updateUser", async (userData, { rejectWithValue }) => {
    try {
        const { email, ...changes } = userData
        const response = await axios.put(`${API}/updateUser/${email}`, changes)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

const userSlice = createSlice({
    name: "userSlice",
    initialState,
    reducers: {
        logout: (state) => {
            state.currentUser = {}
            state.message = null
            state.isLoading = false
            state.isError = false
            state.isSuccess = false
            saveUser(null)
        },
        clearMessage: (state) => {
            state.message = null
            state.isError = false
            state.isSuccess = false
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true
                state.isError = false
                state.isSuccess = false
                state.message = null
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.message = action.payload
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload?.message || action.error.message
            })
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true
                state.isError = false
                state.isSuccess = false
                state.message = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.currentUser = action.payload
                saveUser(action.payload)
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload?.message || action.error.message
            })
            .addCase(updateUser.pending, (state) => {
                state.isLoading = true
                state.isError = false
                state.isSuccess = false
            })
            .addCase(updateUser.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.currentUser = action.payload
                state.message = "Profile updated!"
                saveUser(action.payload)
            })
            .addCase(updateUser.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload?.message || action.error.message
            })
    }
})

export const { logout, clearMessage } = userSlice.actions
export default userSlice.reducer
