import React, { useEffect, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import UsersTable from "../components/UsersTable";
const ManagerUser = () => {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const res = await axios.get(
        `http://localhost:3000/admin/users?q=${query}`,
        { withCredentials: true }
      );
      setUsers(res.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setNotFound(true);
        setUsers([]);
      } else if (error.response?.status === 401) {
        navigate("/admin/login");
      } else {
        console.error("Fetch users error:", error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBlockToggle = async (id, isBlocked) => {
    try {
      const res = await axios.put(
        `http://localhost:3000/admin/users/toggle-block/${id}`,
        { is_blocked: isBlocked },
        { withCredentials: true }
      );
      if (res.status === 404) {
        alert("User not found.");
        return;
      }
      // alert(`User status updated to ${isBlocked ? "Blocked" : "Unblocked"}.`);
      // Update the user list locally to avoid refetching all data
      setUsers(
        users.map((user) =>
          user.id === id ? { ...user, is_blocked: res.data.is_blocked } : user
        )
      );
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/admin/login");
      } else {
        alert(error.response?.data?.message || "Failed to update user status.");
        console.error("Block toggle error:", error);
      }
    }
  };

  useEffect(() => {
    document.title = "Manage Users - Admin";
    fetchUsers();
  }, [query]); 

  return (
    <div className="container">
      <div className="d-flex justify-content-center align-items-center w-100 mb-2 mt-1">
        <h2 className="mb-4">Manage Users</h2>
      </div>
      <div className="d-flex justify-content-center align-items-center w-100 manageBooks ">
        <div className="search-box py-1 px-3 border rounded-pill">
          <input
            type="text"
            placeholder="Search users by username, email, or phone"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClick={(e) => e.key === "Enter" && setQuery()}
            onKeyDown={(e) => e.key === "Enter" && setQuery()}
          />
          {loading && <div className="loader"></div>}
          <button className="btn search-btn" onClick={setQuery}>
            <SearchIcon />
          </button>
        </div>
      </div>
      <UsersTable
        users={users}
        notFound={notFound}
        loading={loading}
        onBlockToggle={handleBlockToggle}
      />
    </div>
  );
};

export default ManagerUser;
