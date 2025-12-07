import axios from "axios";
import React, { useState, useEffect } from "react";
import Bar from "../components/Bar";
import { Rating } from "@mui/material";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { useParams } from "react-router-dom";
import Review from "../components/Review";
import PriceDiscount from "../components/PriceDiscount";
const BookDescription = () => {
  const { id } = useParams();
  const [inBasket, setInBasket] = useState();
  const [data, setData] = useState([]);
  const [otherData, setOtherData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    console.log(id);
    axios
      .get(`http://localhost:5000/api/bookfulldes/${id}`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.status === 400) {
          setError("Bad Request");
          return;
        }
        if (res.status === 404) {
          setData();
          setOtherData();
          setError("book not found");
        }
        if (res.status === 401) {
          window.location.href = "/login";
          return;
        }
        const bookdetails = res.data; // Array of books
        const findBook = bookdetails.find((book) => book.id == id);
        const otherFindBooks = bookdetails.filter((book) => book.id != id);

        setOtherData(otherFindBooks);
        setData(findBook);
        setInBasket(findBook.isBasket);
      })
      .catch((err) => {
        if (err.status === 404) {
          setData();
          setOtherData();
          setError("BOOK NOT FOUND");
          return;
        }
        console.error(err.message);
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, inBasket]);

  const addItem = (id) => {
    axios
      .put(
        `http://localhost:5000/api/basket/${id}`,
        { updateType: inBasket ? "remove" : "add" },
        { withCredentials: true }
      )
      .then((res) => {
        if (res.status === 200) {
          // alert(res.data.message);
          setInBasket(res.data.status);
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
  if (error)
    return (
      <div className="d-flex flex-column justify-content-center align-items-center w-100 h-100">
        {/* <img src="/uploads/page not found.png" alt="not found image" style={{height : "200px", width : "auto"}} /> */}
        <p>{error}</p>
      </div>
    );
  if (!data)
    return (
      <div className="d-flex justify-content-center">
        <DataNotFound data="No book found" />
      </div>
    );

  return (
    <div className="container">
      <div className="row g-3">
        <div className="col-12 col-md-3 my-1">
          <div className="border rounded position-relative">
            {data.bestselling && (
              <img
                src="/uploads/bestseller.png"
                alt="bestselling image"
                style={{
                  width: "100px",
                  height: "auto",
                  position: "absolute",
                  top: "0px",
                  right: "0px",
                  zIndex: 10,
                }}
              />
            )}
            {!data.image_path ? (
              <img
                src="data:image/png;base64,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"
                alt="No image"
                style={{
                  width: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <img
                src={data.image_path}
                alt="Book"
                style={{
                  width: "100%",
                  height: "auto",
                  objectFit: "cover",
                }}
              />
            )}
          </div>
        </div>

        <div className="col-12 col-md-9">
          <div className="p-3 border rounded h-100">
            <h3>{data.book_name}</h3>
            <h5>author : {data.author_name}</h5>
            <h6 style={{ color: data.status == "available" ? "green" : "red" }}>
              {data.status}
            </h6>
            <h5>Category : {data.category}</h5>
            <PriceDiscount discount={data.discount} price={data.price} />
            <div className="flex flex-col justify-start items-start">
              <p className="m-0 text-lg font-semibold">{data.rank} Rating</p>
              <p className="m-0">
                <Rating
                  name="half-rating-read"
                  value={data.rank}
                  precision={0.5}
                  size="large"
                  readOnly
                />
              </p>
            </div>
            {data.status == "available" && (
              <div>
                <button
                  className={`btn mt-1 ${
                    !inBasket ? "btn-success" : "btn-danger"
                  }`}
                  id="Basketbtn"
                  onClick={() => addItem(data.id)}
                >
                  <ShoppingCartOutlinedIcon />{" "}
                  {!inBasket ? "Add To Basket" : "Remove From Basket"}
                </button>
              </div>
            )}
            <hr />
            {data.description && <p>{data.description}</p>}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="border rounded-lg flex flex-col overflow-hidden my-4">
        <div className="bg-gray-100 p-4 pb-0">
          <h3 className="text-xl font-semibold">Reviews</h3>
        </div>
        <div className="p-4 pt-0 overflow-y-auto max-h-[400px]">
          <Review id={id} />
        </div>
      </div>

      {/* More Books Section */}
      <div className="border rounded-lg flex flex-col overflow-hidden my-4">
        <div className="bg-gray-100 p-4 text-center">
          <h3 className="text-xl font-semibold">More Books</h3>
        </div>
        {otherData.length == 0 && (
          <p className="col-span-full text-center text-gray-500">
            No more books available in this category.
          </p>
        )}
        <div className="row g-3">
          {otherData &&
            otherData.length > 0 &&
            otherData.map((book) => <Bar key={book.id} dt={book} />)}
        </div>
      </div>
    </div>
  );
};

export default BookDescription;
