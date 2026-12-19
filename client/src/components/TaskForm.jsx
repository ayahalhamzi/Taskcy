import { ErrorMessage, Field, Form, Formik } from "formik"
import { useDispatch, useSelector } from "react-redux"
import { Alert, Button, FormGroup, Label, Modal, ModalBody, ModalHeader } from "reactstrap"
import * as yup from "yup"
import { addTask, updateTask } from "../features/taskSlice.jsx"
import { priorities, todayDate } from "../helpers.js"

// Client-side checks give quick feedback only; the server re-validates everything.
export const validationSchema = yup.object({
    title: yup.string().trim().max(100, "Title must be 100 characters or fewer").required("Title cannot be blank"),

    description: yup.string().max(1000, "Description must be 1000 characters or fewer"),

    dueDate: yup.string().required("Please choose a due date!"),

    estimatedHours: yup
        .number()
        .typeError("Estimated hours must be a number")
        .min(0, "Estimated hours cannot be negative")
        .max(100, "Estimated hours must be 100 or less")
        .required("Estimated hours is required")
})

export default function TaskForm({ mode, task, onClose }) {
    const dispatch = useDispatch()
    const categories = useSelector((state) => state.category.allCategories)
    const email = useSelector((state) => state.user.currentUser.email)

    let initialValues = {
        title: "",
        description: "",
        dueDate: "",
        priority: "medium",
        status: "pending",
        category: "",
        estimatedHours: 1,
        reminder: false
    }

    if (mode === "edit") {
        initialValues = {
            title: task.title,
            description: task.description || "",
            dueDate: task.dueDate,
            priority: task.priority,
            status: task.status,
            category: task.category || "",
            estimatedHours: task.estimatedHours ?? 1,
            reminder: Boolean(task.reminder)
        }
    }

    const handleSubmit = async (values, { setErrors, setStatus }) => {
        setStatus(null)
        const payload = {
            email,
            title: values.title.trim(),
            description: values.description.trim(),
            dueDate: values.dueDate,
            priority: values.priority,
            status: values.status,
            category: values.category,
            estimatedHours: Number(values.estimatedHours),
            reminder: values.reminder
        }

        const action = mode === "create" ? addTask(payload) : updateTask({ ...payload, _id: task._id })
        const result = await dispatch(action)

        if (result.error) {
            // server-side validation / business-rule errors
            setErrors(result.payload?.errors || {})
            setStatus(result.payload?.message || "Could not save the task")
            return
        }
        onClose()
    }

    return (
        <Modal isOpen={true} toggle={onClose} centered>
            <ModalHeader toggle={onClose}>{mode === "create" ? "Add Task" : "Edit Task"}</ModalHeader>

            <ModalBody>
                <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={handleSubmit}>
                    {({ status, isSubmitting }) => (
                        <Form noValidate>
                            {status && <Alert color="danger">{status}</Alert>}

                            <FormGroup>
                                <Label for="title">Task Title</Label>
                                <Field id="title" name="title" type="text" className="form-control" />
                                <ErrorMessage name="title" component="p" className="text-danger" />
                            </FormGroup>

                            <FormGroup>
                                <Label for="description">Description</Label>
                                <Field id="description" name="description" as="textarea" rows="3" className="form-control" />
                                <ErrorMessage name="description" component="p" className="text-danger" />
                            </FormGroup>

                            <FormGroup>
                                <Label for="dueDate">Due Date</Label>
                                <Field
                                    id="dueDate"
                                    name="dueDate"
                                    type="date"
                                    min={mode === "create" ? todayDate : undefined}
                                    className="form-control"
                                />
                                <ErrorMessage name="dueDate" component="p" className="text-danger" />
                            </FormGroup>

                            <FormGroup>
                                <Label for="category">Category</Label>
                                <Field id="category" name="category" as="select" className="form-control">
                                    <option value="">No category</option>
                                    {categories
                                        .filter((c) => !c.isArchived || c.name === initialValues.category)
                                        .map((c) => (
                                            <option key={c._id} value={c.name}>
                                                {c.name}
                                            </option>
                                        ))}
                                </Field>
                                <ErrorMessage name="category" component="p" className="text-danger" />
                            </FormGroup>

                            <FormGroup>
                                <Label for="estimatedHours">Estimated hours</Label>
                                <Field id="estimatedHours" name="estimatedHours" type="number" step="0.5" className="form-control" />
                                <ErrorMessage name="estimatedHours" component="p" className="text-danger" />
                            </FormGroup>

                            <FormGroup>
                                <Label>Priority</Label>
                                <div>
                                    {priorities.map((priority) => (
                                        <label key={priority} className="me-3">
                                            <Field type="radio" name="priority" value={priority} /> {priority}
                                        </label>
                                    ))}
                                </div>
                            </FormGroup>

                            <FormGroup>
                                <label>
                                    <Field type="checkbox" name="reminder" /> Remind me about this task
                                </label>
                            </FormGroup>

                            {mode === "edit" && (
                                <FormGroup>
                                    <Label for="status">Status</Label>
                                    <Field id="status" name="status" as="select" className="form-control">
                                        <option value="pending">Pending</option>
                                        <option value="completed">Completed</option>
                                    </Field>
                                </FormGroup>
                            )}

                            <FormGroup>
                                <Button color="primary" type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? "Saving..." : mode === "create" ? "Save Task" : "Save Changes"}
                                </Button>
                            </FormGroup>
                        </Form>
                    )}
                </Formik>
            </ModalBody>
        </Modal>
    )
}
