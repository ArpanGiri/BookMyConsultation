/**
 * Shared helpers used by several screens.
 */

/** Style object for every react-modal in the app (centred card, no padding). */
export const modalStyles = {
  overlay: {
    backgroundColor: "rgba(255, 255, 255, 0.75)",
    zIndex: 1300,
  },
  content: {
    top: "50%",
    left: "50%",
    right: "auto",
    bottom: "auto",
    marginRight: "-50%",
    transform: "translate(-50%, -50%)",
    padding: 0,
    border: "1px solid #ccc",
    maxHeight: "95vh",
    overflowY: "auto",
  },
};

/** Simple e-mail check: something@something.domain */
export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());

/** Mobile number must be exactly 10 digits */
export const isValidMobile = (mobile) => /^[0-9]{10}$/.test(String(mobile).trim());

/** Date -> "YYYY-MM-DD" (local time) */
export const formatDate = (date) => {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
};

/** ISO date string from the API -> "YYYY-MM-DD" without timezone shifts */
export const displayDate = (value) => (value ? String(value).substring(0, 10) : "");

/** "GENERAL_PHYSICIAN" stays as is - the API values are shown upper-case like the mock-ups */
export const doctorFullName = (doctor) =>
  doctor ? doctor.name || `${doctor.firstName} ${doctor.lastName}` : "";
