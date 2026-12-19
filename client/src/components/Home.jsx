import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Outlet, useNavigate } from "react-router-dom"
import { Col, Container, Row } from "reactstrap"
import Header from "./Header.jsx"
import Footer from "./Footer.jsx"
import CurrentUser from "./CurrentUser.jsx"
import { fetchCategories } from "../features/categorySlice.jsx"
import { fetchStats, fetchTasks } from "../features/taskSlice.jsx"

export default function Home() {
    const dispatch = useDispatch()
    const email = useSelector((state) => state.user.currentUser.email)
    const allTasks = useSelector((state) => state.task.allTasks)
    const navigate = useNavigate()

    useEffect(() => {
        if (!email) {
            navigate("/")
        } else {
            dispatch(fetchTasks(email))
            dispatch(fetchCategories())
        }
    }, [email, navigate, dispatch])

    // keep the server-calculated stats in sync whenever the tasks change
    useEffect(() => {
        if (email) dispatch(fetchStats(email))
    }, [email, allTasks, dispatch])

    return (
        <>
            <Container fluid className="main min-vh-100">
                <Row>
                    <Header />
                </Row>
                <Row>
                    <Col md="3" lg="2" className="p-0">
                        <CurrentUser />
                    </Col>
                    <Col md="9" lg="10" className="page p-4">
                        <Outlet />
                        <Footer />
                    </Col>
                </Row>
            </Container>
        </>
    )
}
