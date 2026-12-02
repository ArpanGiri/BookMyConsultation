import { render, screen } from "@testing-library/react";
import Controller from "./screens/Controller";

// The back end is not available while testing, so fetch always rejects.
beforeEach(() => {
  global.fetch = jest.fn(() => Promise.reject(new Error("offline")));
});

test("renders the header with the application title and login button", () => {
  render(<Controller />);
  expect(screen.getByText(/doctor finder/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
});

test("shows the DOCTORS and APPOINTMENT tabs", () => {
  render(<Controller />);
  expect(screen.getByRole("tab", { name: /doctors/i })).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: /appointment/i })).toBeInTheDocument();
});
