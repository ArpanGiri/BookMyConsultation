import React, { useState } from "react";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Input from "@material-ui/core/Input";
import FormHelperText from "@material-ui/core/FormHelperText";
import Button from "@material-ui/core/Button";
import Typography from "@material-ui/core/Typography";
import { isValidEmail } from "../../common/common";
import { postRequest, saveSession } from "../../util/fetch";

const REQUIRED_MESSAGE = "Please fill out this field";

/**
 * LOGIN tab of the authentication modal.
 * - Email + Password fields (FormControl / InputLabel / Input)
 * - "Please fill out this field" under empty fields
 * - "Enter valid Email" for a badly formatted e-mail (cleared on typing)
 * - Calls POST {baseUrl}auth/login and stores the JWT in sessionStorage
 */
const Login = ({ baseUrl, onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = REQUIRED_MESSAGE;
    else if (!isValidEmail(email)) newErrors.email = "Enter valid Email";
    if (!password) newErrors.password = REQUIRED_MESSAGE;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const loginHandler = async (event) => {
    event.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await postRequest(`${baseUrl}auth/login`, {
        emailId: email.trim(),
        password,
      });
      saveSession(response);
      onLoginSuccess(response);
    } catch (error) {
      setServerError(error.message || "Login failed. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={loginHandler} noValidate>
      <FormControl required>
        <InputLabel htmlFor="login-email">Email</InputLabel>
        <Input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors({ ...errors, email: undefined });
          }}
        />
        {errors.email && (
          <FormHelperText className="error-text">{errors.email}</FormHelperText>
        )}
      </FormControl>

      <FormControl required>
        <InputLabel htmlFor="login-password">Password</InputLabel>
        <Input
          id="login-password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors({ ...errors, password: undefined });
          }}
        />
        {errors.password && (
          <FormHelperText className="error-text">{errors.password}</FormHelperText>
        )}
      </FormControl>

      {serverError && (
        <Typography variant="body2" className="error-text" gutterBottom>
          {serverError}
        </Typography>
      )}

      <Button type="submit" variant="contained" color="primary" disabled={submitting}>
        Login
      </Button>
    </form>
  );
};

export default Login;
