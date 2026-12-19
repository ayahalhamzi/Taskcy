import moment from "moment"
import { useDispatch, useSelector } from "react-redux"
import { Badge, Button, Card, Col, Modal, ModalBody, ModalHeader, Row } from "reactstrap"
import { deleteTask, toggleTask } from "../features/taskSlice.jsx"
import { isOverdue, priorityColor } from "../helpers.js"

export default function TaskDetails({ task, onClose, onEdit }) {
    const dispatch = useDispatch()
    const email = useSelector((state) => state.user.currentUser.email)

    const handleToggle = () => {
        dispatch(toggleTask({ id: task._id, email }))
    }

    const handleDelete = async () => {
        const result = await dispatch(deleteTask({ id: task._id, email }))
        if (!result.error) onClose()
    }

    return (
        <>
            <Modal isOpen={true} toggle={onClose} centered>
                <ModalHeader toggle={onClose}>Task Details</ModalHeader>

                <ModalBody>
                    <div className="d-flex justify-content-between mb-3">
                        <Badge color={priorityColor[task.priority]}>{task.priority}</Badge>
                        <small className="text-secondary">Due date: {moment(task.dueDate).format("DD MMM YYYY")}</small>
                    </div>

                    <h3 className="mb-4">{task.title}</h3>

                    <Card className="p-3 mb-2">
                        <small className="text-secondary">Description</small>
                        <p className="mb-0">{task.description}</p>
                    </Card>

                    <Card className="p-3 mb-2">
                        <small className="text-secondary">Details</small>
                        <p className="mb-0">
                            Category: {task.category || "None"} · Estimated {task.estimatedHours ?? 0}h · Reminder{" "}
                            {task.reminder ? "on" : "off"}
                        </p>
                        <p className="mb-0 small text-secondary">
                            Urgency score: {task.urgencyScore} · {task.daysLeft} day(s) left
                        </p>
                    </Card>

                    <Card className="p-3 mb-4">
                        <small className="text-secondary">Status</small>
                        <p className="mb-0">
                            {task.status}
                            {isOverdue(task) && " (Overdue)"}
                        </p>
                    </Card>

                    <Row>
                        <Col>
                            <Button color="secondary" outline className="w-100" onClick={() => onEdit(task)}>
                                Edit task
                            </Button>
                        </Col>
                        <Col>
                            <Button color="primary" className="w-100" onClick={handleToggle}>
                                Change status
                            </Button>
                        </Col>
                    </Row>

                    <div className="text-center mt-3">
                        <Button color="danger" outline onClick={handleDelete}>
                            Delete task
                        </Button>
                    </div>
                </ModalBody>
            </Modal>
        </>
    )
}
