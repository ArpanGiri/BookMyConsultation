import React, { useState } from "react";
import Modal from "react-modal";
import Card from "@material-ui/core/Card";
import CardHeader from "@material-ui/core/CardHeader";
import CardContent from "@material-ui/core/CardContent";
import FormControl from "@material-ui/core/FormControl";
import TextField from "@material-ui/core/TextField";
import FormHelperText from "@material-ui/core/FormHelperText";
import Typography from "@material-ui/core/Typography";
import Button from "@material-ui/core/Button";
import Rating from "@material-ui/lab/Rating";
import { postRequest } from "../../util/fetch";
import { modalStyles } from "../../common/common";
import "../../common/common.css";

/**
 * "Rate an Appointment" modal.
 * Comments (optional) + 1-5 star rating (required: "Submit a rating").
 * Calls POST {baseUrl}ratings.
 */
const RateAppointment = ({ baseUrl, appointment, onClose }) => {
  const [comments, setComments] = useState("");
  const [rating, setRating] = useState(0);
  const [ratingError, setRatingError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const rateHandler = async (event) => {
    event.preventDefault();
    if (!rating) {
      setRatingError(true);
      return;
    }
    setSubmitting(true);
    try {
      await postRequest(
        `${baseUrl}ratings`,
        {
          appointmentId: appointment.id,
          doctorId: appointment.doctorId,
          rating,
          comments,
        },
        true
      );
      alert("Thank you! Your rating has been submitted.");
      onClose();
    } catch (error) {
      setSubmitting(false);
      alert(error.message || "Unable to submit the rating");
    }
  };

  return (
    <Modal
      ariaHideApp={false}
      isOpen
      contentLabel="Rate an Appointment"
      onRequestClose={onClose}
      style={modalStyles}
    >
      <Card style={{ width: 400, textAlign: "left" }}>
        <CardHeader className="modal-card-header" title="Rate an Appointment" />
        <CardContent>
          <form onSubmit={rateHandler} noValidate>
            <FormControl style={{ marginBottom: 15 }}>
              <TextField
                label="Comments"
                multiline
                minRows={4}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </FormControl>

            <Typography variant="body1" component="div">
              Rating :{" "}
              <Rating
                name="appointment-rating"
                value={rating}
                onChange={(event, value) => {
                  setRating(value || 0);
                  setRatingError(false);
                }}
                style={{ verticalAlign: "middle" }}
              />
            </Typography>
            {ratingError && (
              <FormHelperText className="error-text">Submit a rating</FormHelperText>
            )}
            <br />
            <Button type="submit" variant="contained" color="primary" disabled={submitting}>
              Rate Appointment
            </Button>
          </form>
        </CardContent>
      </Card>
    </Modal>
  );
};

export default RateAppointment;
