import React, { useEffect, useState } from "react";
import Modal from "react-modal";
import Card from "@material-ui/core/Card";
import CardHeader from "@material-ui/core/CardHeader";
import CardContent from "@material-ui/core/CardContent";
import TextField from "@material-ui/core/TextField";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import FormHelperText from "@material-ui/core/FormHelperText";
import Button from "@material-ui/core/Button";
import DateFnsUtils from "@date-io/date-fns";
import { MuiPickersUtilsProvider, KeyboardDatePicker } from "@material-ui/pickers";
import { getRequest, postRequest } from "../../util/fetch";
import { modalStyles, formatDate, doctorFullName } from "../../common/common";
import "../../common/common.css";

const SLOT_UNAVAILABLE = "Either the slot is already booked or not available";

const styles = {
  card: { width: 400, textAlign: "left" },
  field: { marginBottom: 15, minWidth: 200 },
};

/**
 * "Book an Appointment" modal opened from the doctor list.
 * Fields: doctor name (read-only), date picker (defaults to today),
 * time slot (required), medical history and symptoms (optional).
 */
const BookAppointment = ({ baseUrl, isLoggedIn, doctor, onClose }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [timeSlots, setTimeSlots] = useState([]);
  const [timeSlot, setTimeSlot] = useState("");
  const [priorMedicalHistory, setPriorMedicalHistory] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [slotError, setSlotError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load the free time slots of the doctor for the selected date
  useEffect(() => {
    if (!selectedDate || Number.isNaN(new Date(selectedDate).getTime())) {
      setTimeSlots([]);
      return;
    }
    const date = formatDate(selectedDate);
    getRequest(`${baseUrl}doctors/${doctor.id}/timeSlots?date=${date}`)
      .then((data) => setTimeSlots((data && data.timeSlot) || []))
      .catch(() => setTimeSlots([]));
    setTimeSlot("");
  }, [baseUrl, doctor.id, selectedDate]);

  const bookAppointmentHandler = async (event) => {
    event.preventDefault();
    if (!isLoggedIn) {
      alert("Please login to book an appointment");
      return;
    }
    if (!timeSlot) {
      setSlotError(true);
      return;
    }

    setSubmitting(true);
    try {
      await postRequest(
        `${baseUrl}appointments`,
        {
          doctorId: doctor.id,
          appointmentDate: formatDate(selectedDate),
          timeSlot,
          priorMedicalHistory,
          symptoms,
        },
        true
      );
      alert("Appointment booked successfully");
      onClose();
    } catch (error) {
      setSubmitting(false);
      if (error.status === 400 && error.data && error.data.error === "SlotUnavailableException") {
        alert(SLOT_UNAVAILABLE);
      } else if (error.status === 401) {
        alert("Please login to book an appointment");
      } else {
        alert(error.message || SLOT_UNAVAILABLE);
      }
    }
  };

  return (
    <Modal
      ariaHideApp={false}
      isOpen
      contentLabel="Book an Appointment"
      onRequestClose={onClose}
      style={modalStyles}
    >
      <Card style={styles.card}>
        <CardHeader className="modal-card-header" title="Book an Appointment" />
        <CardContent>
          <form onSubmit={bookAppointmentHandler} noValidate>
            <div>
              <TextField
                label="DoctorName"
                required
                disabled
                value={doctorFullName(doctor)}
                style={styles.field}
              />
            </div>

            <div>
              <MuiPickersUtilsProvider utils={DateFnsUtils}>
                <KeyboardDatePicker
                  disableToolbar
                  variant="inline"
                  format="MM/dd/yyyy"
                  margin="normal"
                  id="appointment-date"
                  label="Date picker inline"
                  value={selectedDate}
                  onChange={(date) => setSelectedDate(date)}
                  disablePast
                  autoOk
                  KeyboardButtonProps={{ "aria-label": "change date" }}
                  style={styles.field}
                />
              </MuiPickersUtilsProvider>
            </div>

            <div>
              <FormControl style={styles.field}>
                <InputLabel id="timeslot-label">Timeslot</InputLabel>
                <Select
                  labelId="timeslot-label"
                  value={timeSlot}
                  onChange={(e) => {
                    setTimeSlot(e.target.value);
                    setSlotError(false);
                  }}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {timeSlots.map((slot) => (
                    <MenuItem key={slot} value={slot}>
                      {slot}
                    </MenuItem>
                  ))}
                </Select>
                {slotError && (
                  <FormHelperText className="error-text">Select a time slot</FormHelperText>
                )}
              </FormControl>
            </div>

            <div>
              <FormControl style={styles.field}>
                <TextField
                  label="Medical History"
                  multiline
                  minRows={4}
                  value={priorMedicalHistory}
                  onChange={(e) => setPriorMedicalHistory(e.target.value)}
                />
              </FormControl>
            </div>

            <div>
              <FormControl style={styles.field}>
                <TextField
                  label="Symptoms"
                  multiline
                  minRows={4}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                />
              </FormControl>
            </div>

            <Button type="submit" variant="contained" color="primary" disabled={submitting}>
              Book Appointment
            </Button>
          </form>
        </CardContent>
      </Card>
    </Modal>
  );
};

export default BookAppointment;
