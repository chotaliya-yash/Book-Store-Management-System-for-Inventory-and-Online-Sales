import React, { useState } from "react";
import { redirect } from "react-router-dom";

const Newbookadd = () => {
  const BookType = [
    "Select Type",
    "Literary Fiction",
    "Non-fiction",
    "Science Fiction",
    "Historical Fiction",
    "Horror",
    "Possibly Sci-Fi",
    "True Story",
    "Classic",
    "Adventure fiction",
    "Mystery",
    "false",
    "Fantasy",
    "Thriller",
    "Fantasy Fiction",
    "Memoir",
  ];
  const [bookName, setBookName] = useState("");
  const [author, setAuthor] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [selectType, setSetectType] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  // const [bookType, setBookType] = useState("");
  // const [suggestions, setSuggestions] = useState([]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file)); // preview
    } else {
      setImage(null);
      setPreview(null);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    if (!selectType) {
      setError("Please select a book type before saving.");
      return;
    }
    if (!image) {
      setError("Please upload a book image.");
      setLoading(false);
      return;
    }
    const formData = new FormData();
    formData.append("bookName", bookName);
    formData.append("author", author);
    formData.append("category", selectType);
    formData.append("image", image);
    formData.append("price", price);
    formData.append("description", description);

    console.log("Attempting to send data:", formData);

    try {
      const response = await fetch("http://localhost:3000/api/books", {
        method: "POST",
        body: formData,
      }, {withCredentials: true});

      console.log("ok");
      if(response.status === 401){
        redirect("/admin/login");
      }
      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error Response:", errorData);
        throw new Error(
          errorData.message || `HTTP error! Status: ${response.status}`
        );
      }

      const result = await response.json();
      console.log("Book added successfully (Backend response):", result);
      setSuccess(true);
      setBookName("");
      setAuthor("");
      setSetectType("");
      setPrice("");
      setDescription("");
      setImage(null);
      setPreview(null);
    } catch (err) {
      console.error("Error adding book:", err.message);
      setError(err.message); // Set error state
    } finally {
      setLoading(false);
    }
  };
  const handleSelectChange = (event) => {
    const value = event.target.value;
    setSetectType(value);
    setError(null);
    setSuccess(false);
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "50px auto",
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <h1 className="text-center mb-4">Add New Book</h1> {/* Changed title */}
      {/* Optional: Display feedback messages */}
      {loading && <div className="alert alert-info">Adding book...</div>}
      {error && <div className="alert alert-danger">Error: {error}</div>}
      {success && (
        <div className="alert alert-success">Book added successfully!</div>
      )}
      <form
        onSubmit={handleSubmit}
        className="form-inline d-flex flex-column align-items-start"
      >
        <div className="form-group mb-3 d-flex justify-content-start align-items-center w-100">
          <label
            htmlFor="bookName"
            className="col-form-label"
            style={{ minWidth: "120px" }}
          >
            Book Name:
          </label>
          <input
            type="text"
            className="ms-3 form-control flex-grow-1"
            id="bookName"
            value={bookName}
            onChange={(e) => {
              setBookName(e.target.value);
              console.log(bookName);
            }}
            required // HTML5 validation: makes field mandatory
            placeholder="Enter book name"
          />
        </div>

        {/* Author Input */}
        <div className="form-group mb-3 d-flex justify-content-start align-items-center w-100">
          {" "}
          <label
            htmlFor="authorName"
            className="col-form-label"
            style={{ minWidth: "120px" }}
          >
            {" "}
            Author:
          </label>
          <input
            type="text"
            className="ms-3 form-control flex-grow-1" // flex-grow-1 to take remaining width
            id="authorName" // Corrected id
            value={author} // Controlled component: binds input value to state
            onChange={(e) => setAuthor(e.target.value)} // Updates state on change
            required // HTML5 validation: makes field mandatory
            placeholder="Enter author name"
          />
        </div>

        <div className="form-group mb-3 d-flex justify-content-between align-items-center w-100">
          {" "}
          {/* Added w-100 */}
          <label
            htmlFor="authorName"
            className="col-form-label"
            style={{ minWidth: "120px" }}
          >
            {" "}
            {/* Better label for */}
            select Book Type :
          </label>
          <div className="w-50  d-flex justify-content-between align-items-center">
            <select
              className="form-select bg-dark text-light border-secondary" // Adjusted classes for better dark mode look
              name="selectType"
              id="selectType"
              value={selectType}
              onChange={handleSelectChange}
            >
              <option value="" disabled>
                -- Please select an option --
              </option>
              {BookType.map((data, index) => (
                <option key={index} value={data}>
                  {data}
                </option>
              ))}
            </select>
          </div>
          {/*           
          <div style={{ position: "relative" }}>
            <input
              type="text"
              className="ms-3 form-control flex-grow-1"
              id="bookTypeInput"
              name="bookTypeInput"
              value={bookType}
              onChange={handleBookTypeChange}
              required
              placeholder="Enter book type"
            />
            {suggestions.length > 0 && (
              <ul
                style={{
                  position: "absolute",
                  zIndex: 100,
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  border: "1px solid #ccc",
                  width: "100%",
                  backgroundColor: "#fff",
                  maxHeight: "200px",
                  overflowY: "auto",
                }}
              >
                {suggestions.map((sug, index) => (
                  <li
                    key={index}
                    onClick={() => handleSuggestionClick(sug)}
                    style={{ padding: "8px 12px", cursor: "pointer" }}
                    onMouseEnter={(e) =>
                      (e.target.style.backgroundColor = "#f0f0f0")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.backgroundColor = "#fff")
                    }
                  >
                    {sug}
                  </li>
                ))}
              </ul>
            )}
          </div> */}
        </div>
        {/* Image Upload */}
        <div className="form-group mb-3 w-100">
          <label htmlFor="bookImage" className="form-label">
            Upload Book Image:
          </label>
          <input
            type="file"
            id="bookImage"
            className="form-control"
            accept="image/*"
            onChange={handleImageChange}
            required
          />
          {preview && (
            <img
              src={preview}
              alt="Book preview"
              style={{ marginTop: "10px", maxHeight: "150px" }}
            />
          )}
        </div>
        {/* price */}

        <div className="form-group mb-3 d-flex justify-content-start align-items-center w-100">
          {" "}
          <label
            htmlFor="authorName"
            className="col-form-label"
            style={{ minWidth: "120px" }}
          >
            {" "}
            price:
          </label>
          <input
            type="text"
            className="ms-3 form-control flex-grow-1" // flex-grow-1 to take remaining width
            id="price" // Corrected id
            value={price} // Controlled component: binds input value to state
            onChange={(e) => setPrice(e.target.value)} // Updates state on change
            required // HTML5 validation: makes field mandatory
            placeholder="Enter Price"
          />
        </div>

        {/* description */}
        <div className="form-group mb-3 d-flex justify-content-start align-items-center w-100">
          {" "}
          <label
            htmlFor="authorName"
            className="col-form-label"
            style={{ minWidth: "120px" }}
          >
            {" "}
            description:
          </label>
          <textarea
            style={{height : "100px"}}
            type="text"
            className="ms-3 form-control flex-grow-1" // flex-grow-1 to take remaining width
            id="description" // Corrected id
            value={description} // Controlled component: binds input value to state
            onChange={(e) => setDescription(e.target.value)} // Updates state on change
            required // HTML5 validation: makes field mandatory
            placeholder="Enter Description"
          />
        </div>
        {/* Submit Button */}
        <button
          type="submit"
          className="btn btn-danger mt-3" // Adjusted margin-top
          disabled={loading} // Disable button when loading
        >
          {loading ? "Submitting..." : "Submit Book"}
        </button>
      </form>
    </div>
  );
};

export default Newbookadd;
