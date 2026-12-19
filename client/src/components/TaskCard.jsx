import moment from "moment"
import { useDispatch, useSelector } from "react-redux"
import { Badge, Button, Card, Input, Progress } from "reactstrap"
import { toggleTask } from "../features/taskSlice.jsx"
import { isOverdue, priorityColor, priorityProgress } from "../helpers.js"

export default function TaskCard({ task, onOpen, onEdit }) {
    const dispatch = useDispatch()
    const email = useSelector((state) => state.user.currentUser.email)

    const handleToggle = () => {
        dispatch(toggleTask({ id: task._id, email }))
    }

    const done = task.status === "completed"

    return (
        <>
            <Card className="task-card p-3 mb-2 flex-row align-items-center">
                <Input type="checkbox" aria-label={"Complete " + task.title} className="me-3 mt-0" checked={done} onChange={handleToggle} />

                <div className="flex-grow-1" onClick={() => onOpen(task)}>
                    <div className="task-title">{task.title}</div>
                    <div className="text-secondary small">{task.description}</div>
                    <div className="small text-secondary mt-1">
                        Due {moment(task.dueDate).format("DD MMM YYYY")}
                        {task.category && (
                            <Badge color="info" className="ms-2">
                                {task.category}
                            </Badge>
                        )}
                        <Badge color={priorityColor[task.priority]} className="ms-2">
                            {task.priority}
                        </Badge>
                        {task.reminder && (
                            <span className="ms-2" title="Reminder on">
                                🔔
                            </span>
                        )}
                        {isOverdue(task) && (
                            <Badge color="danger" pill className="ms-2">
                                Overdue
                            </Badge>
                        )}
                    </div>
                </div>

                <div className="mx-3">
                    {done ? (
                        <Progress value={100} color="success" />
                    ) : (
                        <Progress value={priorityProgress[task.priority]} color={priorityColor[task.priority]} />
                    )}
                </div>

                <Button color="link" className="text-secondary" onClick={() => onEdit(task)}>
                    Edit
                </Button>
            </Card>
        </>
    )
}
