import React, { useEffect, useState } from "react";
import BookmarksIcon from "@mui/icons-material/Bookmarks";
import { useNavigate } from "react-router-dom";
import Bar from "../components/Bar";
import axios from "axios";
const SaveLayout = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = "Book Mark - user";
    setLoading(true);

    axios
      .get("http://localhost:5000/api/bookmark", { withCredentials: true })
      .then((res) => {
        // Handle 404 manually if needed
        if (res.status === 404) {
          setData([]);
          return;
        }

        setData(res.data);
      })
      .catch((err) => {
        if (err.response) {
          if (err.response.status === 401) {
            alert("First login");
            navigate("/login");
            return;
          } else if (err.response.status === 404) {
            setData([]);
            return;
          }
          setError(`HTTP error! status: ${err.response.status}`);
        } else {
          setError(`Error: ${err.message}`);
        }
      })
      .finally(() => {
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, 1000);
  if (loading)
    return (
      <div>
        <div class="spinner-border m-5" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  if (error)
    return (
      <div className="d-flex justify-content-center">
        <h1>{error.message}</h1>
      </div>
    );
  return (
    <div className="h-100">
      <div className="d-flex flex-row align-self-center">
        <div className="p-2">
          <BookmarksIcon fontSize="large" />
        </div>
        <h1>BookMark </h1>
      </div>
      <hr />
      {data == 0 ? (
        <div className="empty-bookmark">
          <h1>No Book mark</h1>
        </div>
      ) : (
        <div className="row g-3">
          {data.map((dt) => (
            <Bar key={dt.id} dt={dt} />
          ))}
        </div>
      )}
      <div></div>
    </div>
  );
};

export default SaveLayout;
