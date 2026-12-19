import { ErrorMessage, Field, Form, Formik } from "formik"
import { useDispatch, useSelector } from "react-redux"
import { Alert, Button, Card, Col, Container, FormGroup, Label, Row } from "reactstrap"
import * as yup from "yup"
import { clearMessage, updateUser } from "../features/userSlice.jsx"
import { getCounts } from "../helpers.js"

const schema = yup.object({
    username: yup.string().trim().max(30, "Username must be 30 characters or fewer").required("Username is required"),
    password: yup.string().test("len", "Password must be at least 6 characters", (v) => !v || v.length >= 6)
})

export default function Profile() {
    const dispatch = useDispatch()
    const { currentUser, message, isError, isSuccess } = useSelector((state) => state.user)
    const allTasks = useSelector((state) => state.task.allTasks)
    const counts = getCounts(allTasks)

    const handleSubmit = (values) => {
        const changes = { email: currentUser.email, username: values.username.trim(), profilepic: values.profilepic.trim() }
        if (values.password) changes.password = values.password
        dispatch(updateUser(changes))
    }

    return (
        <>
            <Container className="col-md-8 col-lg-6 mt-2">
                <Card className="p-4">
                    <div className="text-center mb-3">
                        <img
                            src={currentUser.profilepic}
                            alt="profile"
                            className="rounded-circle mb-2"
                            style={{ height: "90px", width: "90px", objectFit: "cover" }}
                        />
                        <h3>{currentUser.username}</h3>
                        <p className="text-secondary small">{currentUser.email}</p>
                    </div>

                    <Row className="mb-4 text-center">
                        <Col>
                            <div className="summary-number">{counts.pending}</div>
                            <small className="text-secondary">On going</small>
                        </Col>
                        <Col>
                            <div className="summary-number">{counts.completed}</div>
                            <small className="text-secondary">Total complete</small>
                        </Col>
                    </Row>

                    {message && (
                        <Alert color={isError ? "danger" : isSuccess ? "success" : "info"} toggle={() => dispatch(clearMessage())}>
                            {message}
                        </Alert>
                    )}

                    <Formik
                        initialValues={{ username: currentUser.username, profilepic: currentUser.profilepic || "", password: "" }}
                        validationSchema={schema}
                        onSubmit={handleSubmit}
                    >
                        <Form noValidate>
                            <FormGroup>
                                <Label for="username">Username</Label>
                                <Field id="username" name="username" className="form-control" />
                                <ErrorMessage name="username" component="p" className="text-danger" />
                            </FormGroup>
                            <FormGroup>
                                <Label for="profilepic">Profile picture link</Label>
                                <Field id="profilepic" name="profilepic" className="form-control" />
                            </FormGroup>
                            <FormGroup>
                                <Label for="password">New password (optional)</Label>
                                <Field id="password" name="password" type="password" className="form-control" />
                                <ErrorMessage name="password" component="p" className="text-danger" />
                            </FormGroup>
                            <Button color="primary" type="submit">
                                Save profile
                            </Button>
                        </Form>
                    </Formik>
                </Card>
            </Container>
        </>
    )
}
