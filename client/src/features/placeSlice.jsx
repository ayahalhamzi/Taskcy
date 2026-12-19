import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import axios from "axios"
import { API } from "../config.js"
import { getError } from "../helpers.js"

const initialState = {
    nearbyPlaces: [],
    location: null, // the user's real position { lat, lng, accuracy }
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

// ask the browser for the user's real position (Geolocation API)
const getPosition = () =>
    new Promise((resolve, reject) => {
        if (!("geolocation" in navigator)) {
            reject(new Error("Your browser does not support geolocation."))
            return
        }
        navigator.geolocation.getCurrentPosition(
            resolve,
            (err) => {
                const messages = {
                    1: "Location permission was denied. Allow location access and try again.",
                    2: "Your position could not be determined.",
                    3: "Finding your position timed out."
                }
                reject(new Error(messages[err.code] || err.message))
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        )
    })

// real position -> server calculates the distances and returns the nearest places
export const findNearbyPlaces = createAsyncThunk("placeSlice/findNearbyPlaces", async (radiusKm, { rejectWithValue }) => {
    try {
        const pos = await getPosition()
        const { latitude, longitude, accuracy } = pos.coords
        const response = await axios.get(`${API}/nearbyPlaces`, { params: { lat: latitude, lng: longitude, radiusKm } })
        return { places: response.data, location: { lat: latitude, lng: longitude, accuracy } }
    } catch (err) {
        return rejectWithValue({ message: getError(err).message })
    }
})

const placeSlice = createSlice({
    name: "placeSlice",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(findNearbyPlaces.pending, (state) => {
                state.isLoading = true
                state.isError = false
                state.message = null
            })
            .addCase(findNearbyPlaces.fulfilled, (state, action) => {
                state.isLoading = false
                state.isSuccess = true
                state.nearbyPlaces = action.payload.places
                state.location = action.payload.location
            })
            .addCase(findNearbyPlaces.rejected, (state, action) => {
                state.isLoading = false
                state.isError = true
                state.message = action.payload?.message || action.error.message
            })
    }
})

export default placeSlice.reducer
