import { ErrorMessage, Field, Form, Formik } from "formik"
import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { Alert, Button, Card, Container, FormGroup, Label } from "reactstrap"
import { FaLock } from "react-icons/fa"
import * as yup from "yup"
import { clearMessage, loginUser } from "../features/userSlice.jsx"

export const loginSchema = yup.object({
    email: yup.string().trim().email("Enter a valid email address").required("Email is required"),
    password: yup.string().required("Password is required")
})

export default function Login() {
    const dispatch = useDispatch()
    const { isLoading, isError, message } = useSelector((state) => state.user)

    useEffect(() => {
        dispatch(clearMessage())
    }, [dispatch])

    const handleSubmit = (values) => {
        dispatch(loginUser({ email: values.email.trim(), password: values.password }))
    }

    return (
        <>
            <Container fluid className="login min-vh-100 d-flex align-items-center justify-content-center">
                <Card className="p-4" style={{ width: "380px" }}>
                    <h2 className="mb-3">
                        LOGIN <FaLock />
                    </h2>
                    {isError && <Alert color="danger">{message}</Alert>}
                    <Formik initialValues={{ email: "", password: "" }} validationSchema={loginSchema} onSubmit={handleSubmit}>
                        <Form noValidate>
                            <FormGroup>
                                <Label for="email">Email</Label>
                                <Field id="email" name="email" type="email" className="form-control" />
                                <ErrorMessage name="email" component="p" className="text-danger" />
                            </FormGroup>
                            <FormGroup>
                                <Label for="password">Password</Label>
                                <Field id="password" name="password" type="password" className="form-control" />
                                <ErrorMessage name="password" component="p" className="text-danger" />
                            </FormGroup>
                            <Button color="primary" type="submit" className="w-100" disabled={isLoading}>
                                {isLoading ? "Logging in..." : "Login"}
                            </Button>
                        </Form>
                    </Formik>
                    <p className="mt-3 mb-0 text-secondary small">
                        No account? <Link to="/register">Register</Link>
                    </p>
                </Card>
            </Container>
        </>
    )
}
