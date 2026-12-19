import { ErrorMessage, Field, Form, Formik } from "formik"
import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate } from "react-router-dom"
import { Alert, Button, Card, Container, FormGroup, Label } from "reactstrap"
import * as yup from "yup"
import { clearMessage, registerUser } from "../features/userSlice.jsx"

export const registerSchema = yup.object({
    username: yup.string().trim().max(30, "Username must be 30 characters or fewer").required("Username is required"),
    email: yup.string().trim().email("Enter a valid email address").required("Email is required"),
    password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
    confirm: yup
        .string()
        .oneOf([yup.ref("password")], "Passwords do not match")
        .required("Please confirm the password")
})

export default function Register() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { isLoading, isError, message } = useSelector((state) => state.user)

    useEffect(() => {
        dispatch(clearMessage())
    }, [dispatch])

    const handleSubmit = async (values) => {
        const result = await dispatch(
            registerUser({ username: values.username.trim(), email: values.email.trim(), password: values.password })
        )
        if (!result.error) navigate("/")
    }

    return (
        <>
            <Container fluid className="login min-vh-100 d-flex align-items-center justify-content-center">
                <Card className="p-4" style={{ width: "380px" }}>
                    <h2 className="mb-3">REGISTER</h2>
                    {isError && <Alert color="danger">{message}</Alert>}
                    <Formik
                        initialValues={{ username: "", email: "", password: "", confirm: "" }}
                        validationSchema={registerSchema}
                        onSubmit={handleSubmit}
                    >
                        <Form noValidate>
                            <FormGroup>
                                <Label for="username">Username</Label>
                                <Field id="username" name="username" className="form-control" />
                                <ErrorMessage name="username" component="p" className="text-danger" />
                            </FormGroup>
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
                            <FormGroup>
                                <Label for="confirm">Confirm password</Label>
                                <Field id="confirm" name="confirm" type="password" className="form-control" />
                                <ErrorMessage name="confirm" component="p" className="text-danger" />
                            </FormGroup>
                            <Button color="primary" type="submit" className="w-100" disabled={isLoading}>
                                {isLoading ? "Creating account..." : "Create account"}
                            </Button>
                        </Form>
                    </Formik>
                    <p className="mt-3 mb-0 text-secondary small">
                        Already registered? <Link to="/">Login</Link>
                    </p>
                </Card>
            </Container>
        </>
    )
}
