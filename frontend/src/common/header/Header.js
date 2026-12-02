import React, { useState } from "react";
import Modal from "react-modal";
import Button from "@material-ui/core/Button";
import Card from "@material-ui/core/Card";
import CardHeader from "@material-ui/core/CardHeader";
import CardContent from "@material-ui/core/CardContent";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import logo from "../../assets/logo.jpeg";
import Login from "../../screens/login/Login";
import Register from "../../screens/register/Register";
import TabContainer from "../tabContainer/TabContainer";
import { modalStyles } from "../common";
import { postRequest, clearSession } from "../../util/fetch";
import "../common.css";
import "./Header.css";

/**
 * Common header shown on every page.
 * - Purple bar with the logo and the "Doctor Finder" title on the left
 * - LOGIN (primary) or LOGOUT (secondary) button on the right
 * - LOGIN opens a react-modal containing a Card with LOGIN / REGISTER tabs
 *
 * Props:
 *  baseUrl     - API base path ("/api/v1/")
 *  isLoggedIn  - whether a user is logged in
 *  onLogin     - called after a successful login / registration
 *  onLogout    - called after logout
 */
const Header = ({ baseUrl, isLoggedIn, onLogin, onLogout }) => {
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const openModal = () => {
    setTabValue(0);
    setModalIsOpen(true);
  };

  const closeModal = () => setModalIsOpen(false);

  const loginSuccessHandler = (user) => {
    onLogin(user);
    closeModal();
  };

  const logoutHandler = async () => {
    try {
      await postRequest(`${baseUrl}auth/logout`, {}, true);
    } catch (e) {
      // token may already be expired - the user is logged out locally anyway
    }
    clearSession();
    onLogout();
  };

  return (
    <div>
      <header className="header">
        <div className="header-left">
          <img src={logo} className="header-logo" alt="Doctor Finder logo" />
          <span className="header-title">Doctor Finder</span>
        </div>
        <div className="header-button">
          {isLoggedIn ? (
            <Button variant="contained" color="secondary" onClick={logoutHandler}>
              Logout
            </Button>
          ) : (
            <Button variant="contained" color="primary" onClick={openModal}>
              Login
            </Button>
          )}
        </div>
      </header>

      <Modal
        ariaHideApp={false}
        isOpen={modalIsOpen}
        contentLabel="Authentication"
        onRequestClose={closeModal}
        style={modalStyles}
      >
        <Card className="auth-card">
          <CardHeader className="modal-card-header" title="Authentication" />
          <CardContent className="auth-card-content">
            <Tabs
              value={tabValue}
              onChange={(event, value) => setTabValue(value)}
              indicatorColor="secondary"
              textColor="inherit"
            >
              <Tab label="Login" />
              <Tab label="Register" />
            </Tabs>
            {tabValue === 0 && (
              <TabContainer>
                <Login baseUrl={baseUrl} onLoginSuccess={loginSuccessHandler} />
              </TabContainer>
            )}
            {tabValue === 1 && (
              <TabContainer>
                <Register
                  baseUrl={baseUrl}
                  onLoggedIn={onLogin}
                  onRegisterSuccess={closeModal}
                />
              </TabContainer>
            )}
          </CardContent>
        </Card>
      </Modal>
    </div>
  );
};

export default Header;
