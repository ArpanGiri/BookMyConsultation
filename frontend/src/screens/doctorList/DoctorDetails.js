import React from "react";
import Modal from "react-modal";
import Card from "@material-ui/core/Card";
import CardHeader from "@material-ui/core/CardHeader";
import CardContent from "@material-ui/core/CardContent";
import Typography from "@material-ui/core/Typography";
import Rating from "@material-ui/lab/Rating";
import { modalStyles, displayDate, doctorFullName } from "../../common/common";
import "../../common/common.css";

/**
 * "Doctor Details" modal opened with the VIEW DETAILS button.
 * Shows name, experience, speciality, date of birth, city, e-mail, mobile and
 * average rating of the doctor.
 */
const DoctorDetails = ({ doctor, onClose }) => {
  const city = doctor.address && doctor.address.city ? doctor.address.city : "-";

  return (
    <Modal
      ariaHideApp={false}
      isOpen
      contentLabel="Doctor Details"
      onRequestClose={onClose}
      style={modalStyles}
    >
      <Card style={{ minWidth: 300, textAlign: "left" }}>
        <CardHeader className="modal-card-header" title="Doctor Details" />
        <CardContent>
          <Typography variant="h6" component="p" gutterBottom>
            Dr: {doctorFullName(doctor)}
          </Typography>
          <Typography variant="body1">
            Total Experience: {doctor.totalYearsOfExp} years
          </Typography>
          <Typography variant="body1">Speciality : {doctor.specialization}</Typography>
          <Typography variant="body1">Date of Birth : {displayDate(doctor.dob)}</Typography>
          <Typography variant="body1">City : {city}</Typography>
          <Typography variant="body1">Email: {doctor.emailId}</Typography>
          <Typography variant="body1">Mobile: {doctor.mobile}</Typography>
          <Typography variant="body1" component="div">
            Rating :{" "}
            <Rating
              value={Number(doctor.ratings) || 0}
              precision={0.5}
              readOnly
              size="small"
              style={{ verticalAlign: "middle" }}
            />
          </Typography>
        </CardContent>
      </Card>
    </Modal>
  );
};

export default DoctorDetails;
