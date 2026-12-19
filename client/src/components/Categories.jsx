import { Field, Form, Formik } from "formik"
import { useDispatch, useSelector } from "react-redux"
import { Alert, Badge, Button, Card, Col, FormGroup, Label, Row } from "reactstrap"
import * as yup from "yup"
import { addCategory, clearCategoryMessage, deleteCategory, updateCategory } from "../features/categorySlice.jsx"

const colors = ["primary", "success", "warning", "danger", "info", "secondary"]

export const categorySchema = yup.object({
    name: yup.string().trim().max(50, "Name must be 50 characters or fewer").required("Name cannot be blank"),
    taskLimit: yup
        .number()
        .typeError("Enter a number")
        .integer("Whole number only")
        .min(1, "At least 1")
        .max(500, "At most 500")
        .required("Task limit is required")
})

export default function Categories() {
    const dispatch = useDispatch()
    const { allCategories, isError, message } = useSelector((state) => state.category)

    const handleAdd = async (values, { resetForm, setErrors }) => {
        const result = await dispatch(addCategory({ ...values, name: values.name.trim(), taskLimit: Number(values.taskLimit) }))
        if (result.error) setErrors(result.payload?.errors || {})
        else resetForm()
    }

    return (
        <>
            <div className="mb-4">
                <p className="side-label mb-1">ORGANISE</p>
                <h2 className="fw-bold mb-0">Categories</h2>
            </div>

            {isError && (
                <Alert color="danger" toggle={() => dispatch(clearCategoryMessage())}>
                    {message}
                </Alert>
            )}

            <Card className="p-3 mb-4">
                <h5>New category</h5>
                <Formik
                    initialValues={{ name: "", description: "", color: "primary", taskLimit: 10, isArchived: false }}
                    validationSchema={categorySchema}
                    onSubmit={handleAdd}
                >
                    {({ errors, touched }) => (
                        <Form noValidate>
                            <Row>
                                <Col md="4">
                                    <FormGroup>
                                        <Label for="cat-name">Name</Label>
                                        <Field id="cat-name" name="name" className="form-control" />
                                        {(touched.name || errors.name) && errors.name && <p className="text-danger mb-0">{errors.name}</p>}
                                    </FormGroup>
                                </Col>
                                <Col md="3">
                                    <FormGroup>
                                        <Label for="cat-color">Colour</Label>
                                        <Field id="cat-color" name="color" as="select" className="form-control">
                                            {colors.map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </Field>
                                    </FormGroup>
                                </Col>
                                <Col md="2">
                                    <FormGroup>
                                        <Label for="cat-limit">Task limit</Label>
                                        <Field id="cat-limit" name="taskLimit" type="number" className="form-control" />
                                        {touched.taskLimit && errors.taskLimit && <p className="text-danger mb-0">{errors.taskLimit}</p>}
                                    </FormGroup>
                                </Col>
                                <Col md="3" className="d-flex align-items-end">
                                    <FormGroup className="w-100">
                                        <Button color="primary" type="submit" className="w-100">
                                            Add category
                                        </Button>
                                    </FormGroup>
                                </Col>
                            </Row>
                            <FormGroup>
                                <Label for="cat-desc">Description</Label>
                                <Field id="cat-desc" name="description" className="form-control" />
                            </FormGroup>
                        </Form>
                    )}
                </Formik>
            </Card>

            {allCategories.map((c) => (
                <Card key={c._id} className="p-3 mb-2 flex-row align-items-center">
                    <div className="flex-grow-1">
                        <div className="task-title">
                            <Badge color={c.color} className="me-2">
                                {c.name}
                            </Badge>
                            {c.isArchived && (
                                <Badge color="secondary" pill>
                                    Archived
                                </Badge>
                            )}
                        </div>
                        <div className="text-secondary small">
                            {c.description} · limit {c.taskLimit} pending tasks
                        </div>
                    </div>
                    <Button
                        color="link"
                        className="text-secondary"
                        onClick={() => dispatch(updateCategory({ _id: c._id, isArchived: !c.isArchived }))}
                    >
                        {c.isArchived ? "Restore" : "Archive"}
                    </Button>
                    <Button color="link" className="text-danger" onClick={() => dispatch(deleteCategory(c._id))}>
                        Delete
                    </Button>
                </Card>
            ))}
        </>
    )
}
