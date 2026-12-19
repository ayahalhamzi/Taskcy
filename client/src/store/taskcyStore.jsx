import { configureStore } from "@reduxjs/toolkit"
import userReducer from "../features/userSlice.jsx"
import taskReducer from "../features/taskSlice.jsx"
import categoryReducer from "../features/categorySlice.jsx"
import placeReducer from "../features/placeSlice.jsx"

export const makeStore = () =>
    configureStore({
        reducer: {
            user: userReducer,
            task: taskReducer,
            category: categoryReducer,
            place: placeReducer
        }
    })

const taskcyStore = makeStore()

export default taskcyStore
