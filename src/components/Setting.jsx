import React, { useEffect, useState } from "react";
import { Switch, Button, Card, CardContent, Typography } from "@mui/material";

const Setting = () => {
  useEffect(()=>{
    document.title = "Setting";
  })
  const [notifications, setNotifications] = useState({
    email: true,
    orderUpdates: true,
    newBookAlerts: false,
  });

  const [security, setSecurity] = useState({
    twoFactorAuth: false,
  });

  return (
    <div className="container py-4">
      {/* Notification Settings */}
      <Card className="mb-4 shadow">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            📩 Notification Settings
          </Typography>

          <div className="d-flex justify-content-between align-items-center py-2">
            <span>Email Notifications</span>
            <Switch
              checked={notifications.email}
              onChange={() =>
                setNotifications({
                  ...notifications,
                  email: !notifications.email,
                })
              }
              color="primary"
            />
          </div>

          <div className="d-flex justify-content-between align-items-center py-2">
            <span>Order Updates</span>
            <Switch
              checked={notifications.orderUpdates}
              onChange={() =>
                setNotifications({
                  ...notifications,
                  orderUpdates: !notifications.orderUpdates,
                })
              }
              color="primary"
            />
          </div>

          <div className="d-flex justify-content-between align-items-center py-2">
            <span>New Book Alerts</span>
            <Switch
              checked={notifications.newBookAlerts}
              onChange={() =>
                setNotifications({
                  ...notifications,
                  newBookAlerts: !notifications.newBookAlerts,
                })
              }
              color="primary"
            />
          </div>
        </CardContent>
      </Card>

      {/* Privacy & Security */}
      <Card className="shadow">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            🔒 Privacy & Security
          </Typography>

          <div className="d-flex justify-content-between align-items-center py-2">
            <span>Enable Two-Factor Authentication</span>
            <Switch
              checked={security.twoFactorAuth}
              onChange={() =>
                setSecurity({
                  ...security,
                  twoFactorAuth: !security.twoFactorAuth,
                })
              }
              color="success"
            />
          </div>

          <div className="d-flex justify-content-between align-items-center py-2">
            <span>Active Sessions</span>
            <Button variant="contained" color="primary" size="small">
              Manage
            </Button>
          </div>

          <div className="d-flex justify-content-between align-items-center py-2 border-top mt-3 pt-3">
            <span className="fw-bold text-danger">Delete Account</span>
            <Button variant="contained" color="error" size="small">
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Setting;
