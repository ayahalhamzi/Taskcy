import { useSelector } from "react-redux"
import { Alert, Card, Col, Row, Spinner } from "reactstrap"
import { isOverdue } from "../helpers.js"
import TaskCard from "./TaskCard.jsx"

export default function TaskList({ filter, onOpen, onEdit }) {
    const { allTasks, isLoading, isError, message, search } = useSelector((state) => state.task)

    let shownTasks = allTasks

    if (filter === "pending") {
        shownTasks = allTasks.filter((task) => task.status === "pending" && !isOverdue(task))
    }

    if (filter === "completed") {
        shownTasks = allTasks.filter((task) => task.status === "completed")
    }

    if (filter === "overdue") {
        shownTasks = allTasks.filter((task) => isOverdue(task))
    }

    shownTasks = shownTasks.filter((task) => task.title.toLowerCase().includes(search.trim().toLowerCase()))

    // most urgent first (the urgency score is calculated on the server)
    shownTasks = [...shownTasks].sort((a, b) => (b.urgencyScore ?? 0) - (a.urgencyScore ?? 0))

    return (
        <>
            <Row className="align-items-end mb-3">
                <Col>
                    <p className="side-label mb-1">STAY ON TRACK</p>
                    <h4 className="mb-0">Tasks</h4>
                </Col>
                {search && (
                    <Col xs="auto" className="text-secondary small">
                        Searching for “{search}”
                    </Col>
                )}
            </Row>

            {isError && <Alert color="danger">{message}</Alert>}

            {isLoading && (
                <div className="text-center p-5">
                    <Spinner color="primary" /> <span className="ms-2">Loading tasks...</span>
                </div>
            )}

            {!isLoading && shownTasks.length === 0 && (
                <Card className="p-5 text-center">
                    <h5>No tasks here yet</h5>
                    <p className="text-secondary small mb-0">Create a task to start organizing your work.</p>
                </Card>
            )}

            {shownTasks.map((task) => (
                <TaskCard key={task._id} task={task} onOpen={onOpen} onEdit={onEdit} />
            ))}
        </>
    )
}
