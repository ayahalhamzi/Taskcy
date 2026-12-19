import { useState } from "react"
import { useSelector } from "react-redux"
import { useSearchParams } from "react-router-dom"
import { Button } from "reactstrap"
import SummaryCards from "./SummaryCards.jsx"
import TaskList from "./TaskList.jsx"
import TaskDetails from "./TaskDetails.jsx"
import TaskForm from "./TaskForm.jsx"

const headings = {
    all: "All Tasks",
    pending: "Pending Tasks",
    completed: "Completed Tasks",
    overdue: "Overdue Tasks"
}

export default function Tasks() {
    const allTasks = useSelector((state) => state.task.allTasks)
    const [params, setParams] = useSearchParams()
    const [selectedId, setSelectedId] = useState(null)
    const [formMode, setFormMode] = useState("")

    const filter = headings[params.get("filter")] ? params.get("filter") : "all"
    const selected = allTasks.find((task) => task._id === selectedId)

    const handleFilter = (newFilter) => {
        setSelectedId(null)
        setParams(newFilter === "all" ? {} : { filter: newFilter })
    }

    const handleAdd = () => {
        setSelectedId(null)
        setFormMode("create")
    }

    const handleEdit = (task) => {
        setSelectedId(task._id)
        setFormMode("edit")
    }

    const handleClose = () => {
        setSelectedId(null)
        setFormMode("")
    }

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <p className="side-label mb-1">YOUR PERSONAL WORKSPACE</p>
                    <h2 className="fw-bold mb-0">{headings[filter]}</h2>
                </div>
                <Button color="primary" onClick={handleAdd}>
                    + Add Task
                </Button>
            </div>

            <SummaryCards onFilter={handleFilter} />
            <TaskList filter={filter} onOpen={(task) => setSelectedId(task._id)} onEdit={handleEdit} />

            {selected && formMode === "" && <TaskDetails task={selected} onClose={handleClose} onEdit={handleEdit} />}
            {formMode !== "" && <TaskForm mode={formMode} task={selected} onClose={handleClose} />}
        </>
    )
}
