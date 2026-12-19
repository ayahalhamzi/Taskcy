import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"
import { API } from "../config.js"
import { getError } from "../helpers.js"

const initialState = {
    allTasks: [], // tasks of the logged in user (with server-calculated fields)
    stats: null, // completion rate, hours remaining ... calculated on the server
    search: "", // text typed in the navigation bar
    message: null,
    isLoading: false,
    isSaving: false,
    isError: false,
    isSuccess: false
}

export const fetchTasks = createAsyncThunk("taskSlice/fetchTasks", async (email, { rejectWithValue }) => {
    try {
        const response = await axios.get(`${API}/allTasks/${email}`)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const fetchStats = createAsyncThunk("taskSlice/fetchStats", async (email, { rejectWithValue }) => {
    try {
        const response = await axios.get(`${API}/taskStats/${email}`)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const addTask = createAsyncThunk("taskSlice/addTask", async (task, { rejectWithValue }) => {
    try {
        const response = await axios.post(`${API}/addTask`, task)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const updateTask = createAsyncThunk("taskSlice/updateTask", async (task, { rejectWithValue }) => {
    try {
        const response = await axios.put(`${API}/updateTask/${task._id}`, task)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const toggleTask = createAsyncThunk("taskSlice/toggleTask", async ({ id, email }, { rejectWithValue }) => {
    try {
        const response = await axios.put(`${API}/toggleTask/${id}`, { email })
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const deleteTask = createAsyncThunk("taskSlice/deleteTask", async ({ id, email }, { rejectWithValue }) => {
    try {
        const response = await axios.delete(`${API}/deleteTask/${id}`, { params: { email } })
        return response.data.id
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

const failed = (state, action) => {
    state.isLoading = false
    state.isSaving = false
    state.isError = true
    state.message = action.payload?.message || action.error.message
}

const replaceTask = (state, task) => {
    state.allTasks = state.allTasks.map((t) => (t._id === task._id ? task : t))
}

const taskSlice = createSlice({
    name: "taskSlice",
    initialState,
    reducers: {
        setSearch: (state, action) => {
            state.search = action.payload
        },
        clearTaskMessage: (state) => {
            state.message = null
            state.isError = false
        },
        clearTasks: () => initialState
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTasks.pending, (state) => {
                state.isLoading = true
                state.isError = false
                state.message = null
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.allTasks = action.payload
            })
            .addCase(fetchTasks.rejected, failed)
            .addCase(fetchStats.fulfilled, (state, action) => {
                state.stats = action.payload
            })
            .addCase(addTask.pending, (state) => {
                state.isSaving = true
            })
            .addCase(addTask.fulfilled, (state, action) => {
                state.isSaving = false
                state.allTasks.push(action.payload)
            })
            .addCase(addTask.rejected, (state) => {
                state.isSaving = false
            })
            .addCase(updateTask.pending, (state) => {
                state.isSaving = true
            })
            .addCase(updateTask.fulfilled, (state, action) => {
                state.isSaving = false
                replaceTask(state, action.payload)
            })
            .addCase(updateTask.rejected, (state) => {
                state.isSaving = false
            })
            .addCase(toggleTask.fulfilled, (state, action) => {
                replaceTask(state, action.payload)
            })
            .addCase(toggleTask.rejected, failed)
            .addCase(deleteTask.fulfilled, (state, action) => {
                state.allTasks = state.allTasks.filter((t) => t._id !== action.payload)
            })
            .addCase(deleteTask.rejected, failed)
    }
})

export const { setSearch, clearTaskMessage, clearTasks } = taskSlice.actions
export default taskSlice.reducer
