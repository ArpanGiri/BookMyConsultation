import React, { useEffect, useState } from "react";
import Paper from "@material-ui/core/Paper";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import RateAppointment from "./RateAppointment";
import { getRequest } from "../../util/fetch";
import "../../common/common.css";

/**
 * APPOINTMENT tab.
 * - Not logged in: "Login to see appointments"
 * - Logged in: list of the user's appointments (Paper per appointment) with a
 *   RATE APPOINTMENT button that opens the rating modal.
 */
const Appointment = ({ baseUrl, isLoggedIn, user }) => {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");
  const [ratingAppointment, setRatingAppointment] = useState(null);

  useEffect(() => {
    if (!isLoggedIn || !user) {
      setAppointments([]);
      return;
    }
    getRequest(`${baseUrl}users/${user.id}/appointments`, true)
      .then((data) => {
        setAppointments(data || []);
        setError("");
      })
      .catch((e) => setError(e.message || "Unable to load appointments"));
  }, [baseUrl, isLoggedIn, user]);

  if (!isLoggedIn) {
    return (
      <Typography variant="h6" style={{ marginTop: 20, color: "grey" }}>
        Login to see appointments
      </Typography>
    );
  }

  return (
    <div>
      {error && (
        <Typography className="error-text" variant="body2">
          {error}
        </Typography>
      )}
      {!error && appointments.length === 0 && (
        <Typography variant="body1" style={{ marginTop: 20 }}>
          You have no appointments yet.
        </Typography>
      )}
      {appointments.map((appointment) => (
        <Paper key={appointment.id} className="list-paper" elevation={1}>
          <Typography variant="h6" component="p">
            Dr: {appointment.doctorName}
          </Typography>
          <Typography variant="body1">Date: {appointment.appointmentDate}</Typography>
          <Typography variant="body1">Time: {appointment.timeSlot}</Typography>
          <Typography variant="body1">Symptoms : {appointment.symptoms}</Typography>
          <Typography variant="body1">
            priorMedicalHistory: {appointment.priorMedicalHistory}
          </Typography>
          <br />
          <Button
            variant="contained"
            color="primary"
            onClick={() => setRatingAppointment(appointment)}
          >
            Rate Appointment
          </Button>
        </Paper>
      ))}

      {ratingAppointment && (
        <RateAppointment
          baseUrl={baseUrl}
          appointment={ratingAppointment}
          onClose={() => setRatingAppointment(null)}
        />
      )}
    </div>
  );
};

export default Appointment;
