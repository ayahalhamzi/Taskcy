import { useDispatch, useSelector } from "react-redux"
import { useNavigate, NavLink as RouterLink } from "react-router-dom"
import { Button, Input, Nav, NavItem, Navbar } from "reactstrap"
import { FaSignOutAlt } from "react-icons/fa"
import { logout } from "../features/userSlice.jsx"
import { clearTasks, setSearch } from "../features/taskSlice.jsx"

// Navigation bar with links and a search box that filters the tasks by title
export default function Header() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const search = useSelector((state) => state.task.search)

    const handleSearch = (e) => {
        e.preventDefault()
        navigate("/home")
    }

    const handleLogout = () => {
        dispatch(clearTasks())
        dispatch(logout())
    }

    return (
        <>
            <Navbar className="top-nav px-3" container={false}>
                <div className="brand me-4">
                    <span className="brand-mark">✣</span>Taskcy
                </div>

                <Nav className="me-auto" navbar>
                    <NavItem>
                        <RouterLink to="/home" end className="nav-link">
                            Tasks
                        </RouterLink>
                    </NavItem>
                    <NavItem>
                        <RouterLink to="/home/places" className="nav-link">
                            Study Places
                        </RouterLink>
                    </NavItem>
                    <NavItem>
                        <RouterLink to="/home/categories" className="nav-link">
                            Categories
                        </RouterLink>
                    </NavItem>
                    <NavItem>
                        <RouterLink to="/home/about" className="nav-link">
                            About the Developers
                        </RouterLink>
                    </NavItem>
                </Nav>

                <form className="d-flex me-3" role="search" onSubmit={handleSearch}>
                    <Input
                        type="search"
                        aria-label="Search tasks"
                        placeholder="Search tasks"
                        value={search}
                        onChange={(e) => dispatch(setSearch(e.target.value))}
                        className="me-2"
                    />
                    <Button color="primary" outline type="submit">
                        Search
                    </Button>
                </form>

                <Button color="link" className="logout-btn" onClick={handleLogout} aria-label="Logout" title="Logout">
                    <FaSignOutAlt />
                </Button>
            </Navbar>
        </>
    )
}
