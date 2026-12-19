import { useSelector } from "react-redux"
import { Card, Col, Row } from "reactstrap"
import { getCounts } from "../helpers.js"

export default function SummaryCards({ onFilter }) {
    const allTasks = useSelector((state) => state.task.allTasks)
    const stats = useSelector((state) => state.task.stats)
    const counts = getCounts(allTasks)

    const boxes = [
        { name: "Total tasks", count: counts.all, filter: "all", color: "text-primary" },
        { name: "Pending", count: counts.pending, filter: "pending", color: "text-warning" },
        { name: "Completed", count: counts.completed, filter: "completed", color: "text-success" },
        { name: "Overdue", count: counts.overdue, filter: "overdue", color: "text-danger" }
    ]

    return (
        <>
            <Row className="mb-4">
                {boxes.map((box) => (
                    <Col key={box.name} xs="6" lg="3" className="mb-3">
                        <Card className="summary-card p-3" onClick={() => onFilter(box.filter)}>
                            <div className={"summary-number " + box.color}>{box.count}</div>
                            <small className="text-secondary">{box.name}</small>
                        </Card>
                    </Col>
                ))}
                {stats && (
                    <Col xs="12" className="text-secondary small">
                        Completion rate {stats.completionRate}% · {stats.hoursRemaining}h of work remaining
                    </Col>
                )}
            </Row>
        </>
    )
}
