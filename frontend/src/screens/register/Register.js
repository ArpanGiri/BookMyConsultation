import React, { useState } from "react";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Input from "@material-ui/core/Input";
import FormHelperText from "@material-ui/core/FormHelperText";
import Button from "@material-ui/core/Button";
import Typography from "@material-ui/core/Typography";
import { isValidEmail, isValidMobile } from "../../common/common";
import { postRequest, saveSession } from "../../util/fetch";

const REQUIRED_MESSAGE = "Please fill out this field";

const FIELDS = [
  { name: "firstName", label: "First Name", type: "text" },
  { name: "lastName", label: "Last Name", type: "text" },
  { name: "email", label: "Email Id", type: "email" },
  { name: "password", label: "Password", type: "password" },
  { name: "mobile", label: "Mobile No.", type: "tel" },
];

const EMPTY_FORM = { firstName: "", lastName: "", email: "", password: "", mobile: "" };

/**
 * REGISTER tab of the authentication modal.
 * - First name, Last name, Email, Password, Mobile No.
 * - Required-field, e-mail and mobile number validation
 * - Calls POST {baseUrl}users/register, shows "Registration Successful" and
 *   then logs the new user in through POST {baseUrl}auth/login
 */
const Register = ({ baseUrl, onLoggedIn, onRegisterSuccess }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const changeHandler = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: undefined }); // message disappears while retyping
  };

  const validate = () => {
    const newErrors = {};
    FIELDS.forEach(({ name }) => {
      if (!String(form[name]).trim()) newErrors[name] = REQUIRED_MESSAGE;
    });
    if (!newErrors.email && !isValidEmail(form.email)) newErrors.email = "Enter valid Email";
    if (!newErrors.mobile && !isValidMobile(form.mobile)) {
      newErrors.mobile = "Enter valid mobile number";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const registerHandler = async (event) => {
    event.preventDefault();
    setServerError("");
    setSuccessMessage("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await postRequest(`${baseUrl}users/register`, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        emailId: form.email.trim(),
        password: form.password,
        mobile: form.mobile.trim(),
      });
      setSuccessMessage("Registration Successful");

      // Log the newly registered user in
      const loginResponse = await postRequest(`${baseUrl}auth/login`, {
        emailId: form.email.trim(),
        password: form.password,
      });
      saveSession(loginResponse);
      onLoggedIn(loginResponse);
      setForm(EMPTY_FORM);

      // keep the success message visible for a moment, then close the modal
      setTimeout(() => onRegisterSuccess(), 1500);
    } catch (error) {
      setServerError(error.message || "Registration failed. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={registerHandler} noValidate>
      {FIELDS.map(({ name, label, type }) => (
        <FormControl required key={name}>
          <InputLabel htmlFor={`register-${name}`}>{label}</InputLabel>
          <Input
            id={`register-${name}`}
            name={name}
            type={type}
            value={form[name]}
            onChange={changeHandler}
          />
          {errors[name] && (
            <FormHelperText className="error-text">{errors[name]}</FormHelperText>
          )}
        </FormControl>
      ))}

      {successMessage && (
        <Typography variant="body1" className="auth-success">
          {successMessage}
        </Typography>
      )}
      {serverError && (
        <Typography variant="body2" className="error-text" gutterBottom>
          {serverError}
        </Typography>
      )}

      <Button type="submit" variant="contained" color="primary" disabled={submitting}>
        Register
      </Button>
    </form>
  );
};

export default Register;
