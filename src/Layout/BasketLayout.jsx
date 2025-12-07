import React, { useState, useEffect } from "react";
import BasketBar from "../components/BasketBar";
import axios from "axios";
import BasketRightSide from "../components/BasketRightSide";
import { redirect } from "react-router-dom";

const BasketLayout = () => {
  const [data, setData] = useState([]);
  const [error, setError] = useState();
  const [loading, setLoading] = useState(false);
  const availableBooks = data.filter((b) => b.status === "available");
  useEffect(() => {
    document.title = "Basket/card";
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const res = await axios.get("http://localhost:5000/api/basket", {
          withCredentials: true,
        });
        if (res.status == 401) {
          redirect("login");
        }
        if (res.status == 404) {
          setError("Not Any Book in you Basket");
          return;
        }
        setData(res.data);
      } catch (err) {
        setError(err);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  const cancelItem = (id) => {
    axios
      .put(
        `http://localhost:5000/api/basket/${id}`,
        { updateType: "remove" },
        { withCredentials: true }
      )
      .then((res) => {
        if (res.status === 200) {
          alert(res.data.message);
          window.location.reload();
        }
      })
      .catch((err) => {
        if (err.response) {
          if (err.response.status === 401) {
            alert("Unauthorized. Please log in.");
            // Redirect the user to the login page
            window.location.href = "/login";
            return;
          } else if (err.response.status === 404) {
            alert("Item not found in basket.");
          } else if (err.response.status === 400) {
            alert(`Bad Request: ${err.response.data.message}`);
          } else {
            alert(`Server error: ${err.response.status}`);
          }
        } else {
          alert("Network Error: Could not connect to the server.");
        }
      });
  };

  if (loading)
    return (
      <div>
        <div className="spinner-border m-5" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  return (
    <div>
      <div className="container">
        <div className="row">
          <div className="col-lg-8 col-12 ">
            <div>
              <div className="d-flex flex-rows justify-content-center  border rounded-3 libertinus-sans-regular p-0 m-0">
                <p style={{ fontSize: "30px" }}>Basket</p>
              </div>
              <div className="d-flex mt-2">
                <p className="fs-6">Number of Book</p>
              </div>
              {loading && (
                <div className="save-container">
                  <div className="spinner-border m-5" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              )}
              {error == 0 && (
                <div>
                  <p>{error}</p>
                </div>
              )}

              {data == 0 ? (
                <div>
                  <h3>Not Any Book in you Basket</h3>
                </div>
              ) : (
                data.map((b, index) => (
                  <BasketBar data={b} key={index} CancelItem={cancelItem} />
                ))
              )}
            </div>
          </div>
          {availableBooks.length != 0 && (
            <div className="col-lg-4 col-12">
              {data != 0 && <BasketRightSide data={availableBooks} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BasketLayout;
