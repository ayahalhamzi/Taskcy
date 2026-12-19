import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"
import { API } from "../config.js"
import { getError } from "../helpers.js"

const initialState = {
    allCategories: [],
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

export const fetchCategories = createAsyncThunk("categorySlice/fetchCategories", async (_, { rejectWithValue }) => {
    try {
        const response = await axios.get(`${API}/allCategories`)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const addCategory = createAsyncThunk("categorySlice/addCategory", async (category, { rejectWithValue }) => {
    try {
        const response = await axios.post(`${API}/addCategory`, category)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const updateCategory = createAsyncThunk("categorySlice/updateCategory", async (category, { rejectWithValue }) => {
    try {
        const response = await axios.put(`${API}/updateCategory/${category._id}`, category)
        return response.data
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

export const deleteCategory = createAsyncThunk("categorySlice/deleteCategory", async (categoryId, { rejectWithValue }) => {
    try {
        const response = await axios.delete(`${API}/deleteCategory/${categoryId}`)
        return response.data.id
    } catch (err) {
        return rejectWithValue(getError(err))
    }
})

const failed = (state, action) => {
    state.isLoading = false
    state.isError = true
    state.message = action.payload?.message || action.error.message
}

const categorySlice = createSlice({
    name: "categorySlice",
    initialState,
    reducers: {
        clearCategoryMessage: (state) => {
            state.message = null
            state.isError = false
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.isLoading = true
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.allCategories = action.payload
            })
            .addCase(fetchCategories.rejected, failed)
            .addCase(addCategory.fulfilled, (state, action) => {
                state.allCategories.push(action.payload)
            })
            .addCase(updateCategory.fulfilled, (state, action) => {
                state.allCategories = state.allCategories.map((c) => (c._id === action.payload._id ? action.payload : c))
            })
            .addCase(updateCategory.rejected, failed)
            .addCase(deleteCategory.fulfilled, (state, action) => {
                state.allCategories = state.allCategories.filter((c) => c._id !== action.payload)
            })
            .addCase(deleteCategory.rejected, failed)
    }
})

export const { clearCategoryMessage } = categorySlice.actions
export default categorySlice.reducer
