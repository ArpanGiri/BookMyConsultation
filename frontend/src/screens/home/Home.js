import React, { useState } from "react";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import Header from "../../common/header/Header";
import TabContainer from "../../common/tabContainer/TabContainer";
import DoctorList from "../doctorList/DoctorList";
import Appointment from "../appointment/Appointment";
import "./Home.css";

/**
 * Landing page (http://localhost:3000/).
 * Shows the common header and two tabs:
 *   DOCTORS     - list of doctors with a speciality filter
 *   APPOINTMENT - the logged-in user's appointments
 */
const Home = ({ baseUrl, isLoggedIn, user, onLogin, onLogout }) => {
  const [tabValue, setTabValue] = useState(0);

  return (
    <div>
      <Header
        baseUrl={baseUrl}
        isLoggedIn={isLoggedIn}
        onLogin={onLogin}
        onLogout={onLogout}
      />
      <Tabs
        className="home-tabs"
        value={tabValue}
        onChange={(event, value) => setTabValue(value)}
        indicatorColor="primary"
        textColor="primary"
        variant="fullWidth"
      >
        <Tab label="Doctors" />
        <Tab label="Appointment" />
      </Tabs>
      <div className="home-content">
        {tabValue === 0 && (
          <TabContainer>
            <DoctorList baseUrl={baseUrl} isLoggedIn={isLoggedIn} />
          </TabContainer>
        )}
        {tabValue === 1 && (
          <TabContainer>
            <Appointment baseUrl={baseUrl} isLoggedIn={isLoggedIn} user={user} />
          </TabContainer>
        )}
      </div>
    </div>
  );
};

export default Home;
