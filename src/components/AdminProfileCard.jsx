import { Chip } from "@mui/material";
import React, { useState } from "react";
import PasswordIcon from "@mui/icons-material/Password";
import AdminPasswordChange from "./AdminPasswordChange";
const AdminProfileCard = ({ profileInfo }) => {
  const [openEdit, setOpenEdit] = useState(false);
  const handleDialog = () => {
    setOpenEdit(true);
  };
  const handleClose = () => {
    setOpenEdit(false);
  };
  return (
    <div className="max-w-xl w-full bg-white shadow-md rounded-2xl p-6 flex items-center gap-6">
      {/* Info Section */}
      <div className="flex-1">
        <h2 className="text-lg font-semibold">{profileInfo.name}</h2>
        <p className="text-gray-600">{profileInfo.email}</p>
        <Chip
          label={profileInfo.role}
          color={`${profileInfo.role === "supervisor" && "warning"}`}
        />
        <br />
        <button className="mt-2 btn btn-dark" onClick={handleDialog}>
          <PasswordIcon className="me-2" />
          Change Password
        </button>
        <AdminPasswordChange
          open={openEdit}
          onClose={handleClose}
          employeeId={profileInfo.id}
        />
      </div>
    </div>
  );
};

export default AdminProfileCard;
