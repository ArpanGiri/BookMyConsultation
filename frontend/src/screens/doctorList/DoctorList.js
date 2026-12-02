import React, { useEffect, useState } from "react";
import Paper from "@material-ui/core/Paper";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import MenuItem from "@material-ui/core/MenuItem";
import Rating from "@material-ui/lab/Rating";
import BookAppointment from "./BookAppointment";
import DoctorDetails from "./DoctorDetails";
import { getRequest } from "../../util/fetch";
import { doctorFullName } from "../../common/common";
import "../../common/common.css";

const styles = {
  list: { width: "40%", margin: "0 auto" },
  filter: { minWidth: 200, marginBottom: 10 },
  bookButton: { width: "40%", margin: 10 },
  detailsButton: { width: "40%", margin: 10, backgroundColor: "green", color: "white" },
  rating: { verticalAlign: "middle" },
};

/**
 * DOCTORS tab: speciality drop-down + list of doctors.
 * Each doctor is a Paper with name, speciality, average rating and the
 * BOOK APPOINTMENT / VIEW DETAILS buttons that open the corresponding modals.
 */
const DoctorList = ({ baseUrl, isLoggedIn }) => {
  const [specialities, setSpecialities] = useState([]);
  const [selectedSpeciality, setSelectedSpeciality] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [detailsDoctor, setDetailsDoctor] = useState(null);

  // Load the speciality list once
  useEffect(() => {
    getRequest(`${baseUrl}doctors/speciality`)
      .then(setSpecialities)
      .catch(() => setSpecialities([]));
  }, [baseUrl]);

  // Load (filtered) doctors whenever the speciality changes
  useEffect(() => {
    const query = selectedSpeciality ? `?speciality=${selectedSpeciality}` : "";
    getRequest(`${baseUrl}doctors${query}`)
      .then((data) => {
        setDoctors(data || []);
        setError("");
      })
      .catch((e) => setError(e.message || "Unable to load doctors"));
  }, [baseUrl, selectedSpeciality]);

  return (
    <div>
      <Typography variant="body1" style={{ marginTop: 15 }}>
        Select Speciality:
      </Typography>
      <FormControl variant="filled" style={styles.filter}>
        <Select
          value={selectedSpeciality}
          onChange={(e) => setSelectedSpeciality(e.target.value)}
          displayEmpty
        >
          <MenuItem value="">
            <em>All</em>
          </MenuItem>
          {specialities.map((speciality) => (
            <MenuItem key={speciality} value={speciality}>
              {speciality}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {error && (
        <Typography className="error-text" variant="body2">
          {error}
        </Typography>
      )}

      <div style={styles.list}>
        {doctors.map((doctor) => (
          <Paper key={doctor.id} className="list-paper" elevation={1}>
            <Typography variant="h6" component="p" gutterBottom>
              Doctor Name : {doctorFullName(doctor)}
            </Typography>
            <Typography variant="body1">Speciality : {doctor.specialization}</Typography>
            <Typography variant="body1" component="div">
              Rating :{" "}
              <Rating
                value={Number(doctor.ratings) || 0}
                precision={0.5}
                readOnly
                size="small"
                style={styles.rating}
              />
            </Typography>
            <div>
              <Button
                variant="contained"
                color="primary"
                style={styles.bookButton}
                onClick={() => setBookingDoctor(doctor)}
              >
                Book Appointment
              </Button>
              <Button
                variant="contained"
                style={styles.detailsButton}
                onClick={() => setDetailsDoctor(doctor)}
              >
                View Details
              </Button>
            </div>
          </Paper>
        ))}
        {!error && doctors.length === 0 && (
          <Typography variant="body1">No doctors found.</Typography>
        )}
      </div>

      {bookingDoctor && (
        <BookAppointment
          baseUrl={baseUrl}
          isLoggedIn={isLoggedIn}
          doctor={bookingDoctor}
          onClose={() => setBookingDoctor(null)}
        />
      )}
      {detailsDoctor && (
        <DoctorDetails doctor={detailsDoctor} onClose={() => setDetailsDoctor(null)} />
      )}
    </div>
  );
};

export default DoctorList;
