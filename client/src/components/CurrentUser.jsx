import { useSelector } from "react-redux"
import { NavLink as RouterLink } from "react-router-dom"
import { Badge } from "reactstrap"
import { getCounts } from "../helpers.js"

// side panel: the logged in user and the task categories with counts
export default function CurrentUser() {
    const currentUser = useSelector((state) => state.user.currentUser)
    const allTasks = useSelector((state) => state.task.allTasks)
    const counts = getCounts(allTasks)

    return (
        <>
            <div className="side-menu p-3 h-100">
                <div className="text-center mb-4">
                    <img
                        src={currentUser.profilepic}
                        alt="profile"
                        className="rounded-circle mb-2"
                        style={{ height: "90px", width: "90px", objectFit: "cover" }}
                    />
                    <h5 className="mb-0">{currentUser.username}</h5>
                    <small className="text-secondary">{currentUser.email}</small>
                    <div className="mt-2">
                        <RouterLink to="/home/profile" className="btn btn-outline-secondary btn-sm">
                            Edit profile
                        </RouterLink>
                    </div>
                </div>

                <p className="side-label">WORKSPACE</p>
                <ul className="list-unstyled">
                    <li className="mb-2">
                        <RouterLink to="/home" end className="side-link">
                            All Tasks{" "}
                            <Badge color="secondary" className="float-end">
                                {counts.all}
                            </Badge>
                        </RouterLink>
                    </li>
                    <li className="mb-2">
                        <RouterLink to="/home?filter=pending" className="side-link">
                            <span className="dot bg-warning" />
                            Pending{" "}
                            <Badge color="secondary" className="float-end">
                                {counts.pending}
                            </Badge>
                        </RouterLink>
                    </li>
                    <li className="mb-2">
                        <RouterLink to="/home?filter=completed" className="side-link">
                            <span className="dot bg-success" />
                            Completed{" "}
                            <Badge color="secondary" className="float-end">
                                {counts.completed}
                            </Badge>
                        </RouterLink>
                    </li>
                    <li className="mb-2">
                        <RouterLink to="/home?filter=overdue" className="side-link">
                            <span className="dot bg-danger" />
                            Overdue{" "}
                            <Badge color="secondary" className="float-end">
                                {counts.overdue}
                            </Badge>
                        </RouterLink>
                    </li>
                </ul>
            </div>
        </>
    )
}
