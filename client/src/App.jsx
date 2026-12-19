import "bootstrap/dist/css/bootstrap.css"
import "./App.css"
import { useSelector } from "react-redux"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import Home from "./components/Home.jsx"
import Login from "./components/Login.jsx"
import Register from "./components/Register.jsx"
import Tasks from "./components/Tasks.jsx"
import Categories from "./components/Categories.jsx"
import Places from "./components/Places.jsx"
import About from "./components/About.jsx"
import Profile from "./components/Profile.jsx"

function App() {
    const email = useSelector((state) => state.user.currentUser?.email)

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={email ? <Navigate to="/home" replace /> : <Login />} />
                <Route path="/register" element={email ? <Navigate to="/home" replace /> : <Register />} />

                <Route path="/home" element={email ? <Home /> : <Navigate to="/" replace />}>
                    <Route index element={<Tasks />} />
                    <Route path="categories" element={<Categories />} />
                    <Route path="places" element={<Places />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="about" element={<About />} />
                </Route>

                <Route path="*" element={<Navigate to={email ? "/home" : "/"} replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
