import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Route } from "react-router-dom";
import Home from "../screens/home/Home";
import { getToken, getLoggedInUser, clearSession } from "../util/fetch";

/**
 * Handles routing for the application and keeps the login state that is
 * shared by the header and the home page.
 */
const Controller = () => {
  const baseUrl = "/api/v1/";
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(getToken()));
  const [user, setUser] = useState(getLoggedInUser());

  const loginHandler = (loggedInUser) => {
    setUser(getLoggedInUser() || loggedInUser);
    setIsLoggedIn(true);
  };

  const logoutHandler = () => {
    setUser(null);
    setIsLoggedIn(false);
  };

  // If the server rejects an expired token, log the user out on the client
  useEffect(() => {
    const onAuthExpired = () => {
      clearSession();
      logoutHandler();
    };
    window.addEventListener("auth-expired", onAuthExpired);
    return () => window.removeEventListener("auth-expired", onAuthExpired);
  }, []);

  return (
    <Router>
      <div className="main-container">
        <Route
          exact
          path="/"
          render={(props) => (
            <Home
              {...props}
              baseUrl={baseUrl}
              isLoggedIn={isLoggedIn}
              user={user}
              onLogin={loginHandler}
              onLogout={logoutHandler}
            />
          )}
        />
      </div>
    </Router>
  );
};

export default Controller;
