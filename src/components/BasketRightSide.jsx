import React, { useState } from "react";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import axios from "axios";
import PriceDiscount from "./PriceDiscount";
import DiscountIcon from "@mui/icons-material/Discount";

const BasketRightSide = (props) => {
  const { data } = props;
  const [paymentOpition, setPaymentOpition] = useState(false);
  const [upi, setUpi] = useState(false);
  const [cdCard, setCdCard] = useState(false);
  const [cod, setCod] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cardCompany, setCardCompany] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [details, setDetails] = useState({});
  const [selectedOption, setSelectedOption] = useState("");

  const [errors, setErrors] = useState({});
  const [couponVisiable, setCouponVisiable] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [appletWarning, setappletWarning] = useState("");

  // ✅ ADDED STATE: To track the monetary value of the applied discount
  const [discountAmount, setDiscountAmount] = useState(0);

  let buyBookList = [];

  // ✅ CALCULATES SUBTOTAL (Price of available books before coupon discount)
  const calculateTotal = () => {
    if (!data) return 0;

    // Only available books
    const availableBooks = data.filter((b) => b.status === "available");

    buyBookList = availableBooks.map((b, index) => ({
      item: index + 1,
      id: b.id,
      book_name: b.book_name,
      // if discount available, take discount, else price
      price: b.discount != 0 ? b.discount : b.price,
    }));

    const total = availableBooks.reduce((sum, item) => {
      // Check if discount is truthy (not null, not 0, not undefined)
      if (item.discount != 0) {
        return sum + parseFloat(item.discount);
      }
      // Otherwise, use the price
      return sum + parseFloat(item.price);
    }, 0);

    return total.toFixed(2);
  };

  // ✅ NEW FUNCTION: Calculates the final bill after applying the coupon discount
  const calculateFinalTotal = () => {
    const subtotal = parseFloat(calculateTotal());
    // Ensure the final total doesn't go below zero
    const finalTotal = subtotal - discountAmount;
    return Math.max(0, finalTotal).toFixed(2);
  };

  // --- Payment Option Navigation ---
  const nextOpition = () => {
    setPaymentOpition((prevValue) => !prevValue);
    setUpi(false);
    setCdCard(false);
    setCod(false);
  };

  const optionSelect = async (value) => {
    setSelectedOption(value);

    try {
      const userInfo = await axios.get("http://localhost:5000/api/profile", {
        withCredentials: true,
      });

      if (userInfo.status == 401) {
        window.location.href = "/login";
      }
      if (userInfo.status === 200) {
        const { id, username, email, phone_number, address } = userInfo.data;
        setDetails({
          id: id,
          username: username,
          email: email,
          phone_number: phone_number,
          address: address,
        });
      }
    } catch (error) {
      if (error.response) {
        const { status, data } = error.response;
        if (status === 404) {
          // Changed to console.error, avoid alert for 404 in optionSelect
          console.error(data.message);
        } else {
          alert("An unexpected server error occurred.");
        }
      } else if (error.request) {
        alert(
          "Failed to connect to the server. Please check your network connection."
        );
      } else {
        alert("An error occurred. Please try again.");
      }
    }

    setLoading(true);
    if (value === "Credit/Debit Cards") {
      setUpi(false);
      setCdCard(true);
      setCod(true);
    } else if (value === "Cash on Delivery") {
      setUpi(false);
      setCdCard(false);
      setCod(true);
    } else {
      setUpi(true);
      setCdCard(false);
      setCod(true);
    }
    setLoading(false);
  };

  // --- Validation ---
  const validateInputs = () => {
    const newErrors = {};

    if (cdCard) {
      if (cardCompany === "") {
        newErrors.cardCompany = "Company not select";
      }
      if (!/^\d{16}$/.test(cardNumber)) {
        newErrors.cardNumber = "Card number must be 16 digits.";
      }
      if (!/^[A-Za-z ]+$/.test(cardholderName)) {
        newErrors.cardholderName = "Name must only contain letters.";
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate)) {
        newErrors.expiryDate = "Expiry must be in MM/YY format.";
      }

      if (!/^\d{3,4}$/.test(cvv)) {
        newErrors.cvv = "CVV must be 3 or 4 digits.";
      }
    }

    if (cod || upi) {
      if (!/^\d{10}$/.test(details.phone_number)) {
        newErrors.phone_number = "Phone number must be 10 digits.";
      }
      if (!details.address || details.address.length < 20) {
        newErrors.address = "Address must be at least 20 characters.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- Order Submission ---
  const sendOrder = async () => {
    if (!validateInputs()) {
      alert("Please fix the validation errors before proceeding.");
      return;
    }

    if (upi || cdCard || cod) {
      let transaction = [];

      if (selectedOption === "UPI") {
        transaction = [
          {
            referenceId: "UPI-" + Math.floor(Math.random() * 1000000),
            status: "Pay",
          },
        ];
      } else if (selectedOption === "Credit/Debit Cards") {
        const privaryInfo = "xxxxxxxxxxxx" + cardNumber.slice(12, 16);
        transaction = [
          {
            cardCompany: cardCompany,
            cardNumber: privaryInfo,
            cardholderName: cardholderName,
            expiryDate: expiryDate,
          },
        ];
      } else if (selectedOption === "Cash on Delivery") {
        transaction = [
          {
            info: "Payment will be collected at delivery",
            status: "Cash on Delivery",
          },
        ];
      }

      try {
        const response = await axios.post(
          "http://localhost:5000/api/order",
          {
            phone_number: details.phone_number,
            order_date: new Date(),
            // ✅ UPDATED: Send the final discounted total amount
            total_amount: calculateFinalTotal(),
            payment_method: selectedOption,
            book_id: buyBookList,
            address: details.address,
            transaction: transaction,
            // Also send discount details if applied
            coupon_applied: appliedCoupon ? appliedCoupon.coupon_code : null,
            discount_amount: discountAmount.toFixed(2),
          },
          { withCredentials: true }
        );

        if (response.status === 200) {
          alert("Order placed successfully!");
          window.location.href = "/Profile";
        }
      } catch (error) {
        console.error("Order failed:", error);
        if (error.response) {
          if (error.response.status === 401) {
            window.location.href = "/login";
          } else {
            alert(
              error.response.data.message ||
                "Failed to place order. Please try again."
            );
          }
        } else if (error.request) {
          alert("No response from server. Please check your connection.");
        } else {
          alert("Unexpected error occurred. Please try again.");
        }
      }
    }
  };

  // --- Coupon Logic ---
  // ✅ FIXED: Now correctly sets the discountAmount state.
  const addCoupon = (coupon) => {
    if (!coupon) return;

    // Use the subtotal for calculation
    const totalBeforeDiscount = parseFloat(calculateTotal());

    // Check minimum order amount requirement
    
    if (totalBeforeDiscount < coupon.min_order_amount) {
      setappletWarning(
        `Minimum order value ₹${coupon.min_order_amount} required.`
      );
      setDiscountAmount(0); // Reset discount if criteria not met
      return;
    }

    let discount = 0;

    // Check discount type
    if (coupon.discount_type === "PERCENT") {
      discount = (totalBeforeDiscount * coupon.discount_value) / 100;
    } else if (coupon.discount_type === "FIXED") {
      discount = coupon.discount_value;
    }

    // Ensure the discount is a positive number and not more than the subtotal
    discount = Math.min(discount, totalBeforeDiscount);

    setDiscountAmount(discount);
    setappletWarning(`✅ Coupon applied! You saved ₹${discount.toFixed(2)}`);
  };

  const ApplyCoupon = async () => {
    // Reset any previous warning/discount
    setappletWarning("");
    setDiscountAmount(0);

    if (!couponCode.trim()) {
      setappletWarning("Please enter a coupon code");
      return;
    }

    try {
      // Assuming this endpoint returns a coupon object if valid and active
      const res = await axios.get(
        `http://localhost:5000/api/coupon/${couponCode}`
      );

      if (res.status === 200 && res.data) {
        setAppliedCoupon(res.data);
        addCoupon(res.data); // Apply the logic directly
      }
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setAppliedCoupon(null);
        setappletWarning("❌ Coupon not found or expired");
      } else {
        setAppliedCoupon(null);
        setappletWarning("⚠️ Error applying coupon. Try again.");
      }
    }
  };

  return (
    <div>
      <div className="d-flex flex-column justify-content-center border rounded-3 libertinus-sans-regular p-0 m-0 overflow-hidden">
        <p className="align-self-center" style={{ fontSize: "30px" }}>
          Bill
        </p>
        <div>
          {data &&
            data
              .filter((b) => b.status === "available")
              .map((b) => (
                <div
                  className="w-full d-flex flex-rows justify-content-between px-3"
                  key={b.id}
                >
                  <p>{b.book_name}</p>
                  <PriceDiscount discount={b.discount} price={b.price} />
                </div>
              ))}
          <hr />

          {/* Subtotal before coupon */}
          <div className="w-full d-flex flex-rows justify-content-between px-3">
            <p>Subtotal</p>
            <p>₹{calculateTotal()}</p>
          </div>

          <div className="mx-3">
            {!couponVisiable && (
              <button
                className="btn btn-warning me-3 my-3 w-100"
                onClick={() => setCouponVisiable(true)}
              >
                <DiscountIcon className="me-2" /> Coupon Code
              </button>
            )}
            {couponVisiable && (
              <div className="w-100 rounded border-2 p-3">
                <p>Coupon Code</p>
                {/* Input box with useState */}
                <input
                  type="text"
                  className="form-control my-2"
                  placeholder="Enter coupon code"
                  value={couponCode.toUpperCase()}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button
                  className="btn btn-warning me-3 my-2 w-100"
                  onClick={ApplyCoupon}
                >
                  <DiscountIcon className="me-2" /> Apply Coupon
                </button>
                {/* Show Success/Warning message */}
                {appletWarning && (
                  <p
                    className={`mt-2 ${
                      appletWarning.includes("✅")
                        ? "text-success"
                        : "text-danger"
                    }`}
                  >
                    {appletWarning}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ✅ ADDED: Display the applied discount amount */}
          {discountAmount > 0 && (
            <>
              <div className="w-full d-flex flex-rows justify-content-between px-3 text-success font-weight-bold">
                <p>Coupon Discount ({appliedCoupon.coupon_code})</p>
                <p>- ₹{discountAmount.toFixed(2)}</p>
              </div>
              <hr />
            </>
          )}

          {/* ✅ UPDATED: Display the Final Grand Total */}
          <div
            className="w-full d-flex flex-rows justify-content-between px-3"
            style={{ fontSize: "1.25rem", fontWeight: "bold" }}
          >
            <p>Grand Total </p>
            <p>₹{calculateFinalTotal()}</p>
          </div>
        </div>
        <button
          id="order"
          className="btn btn-warning mx-3 mb-3"
          onClick={nextOpition}
        >
          Payment Option
        </button>
        {paymentOpition && (
          <div className="p-4">
            <FormControl>
              <RadioGroup
                name="radio-buttons-group"
                value={selectedOption}
                onChange={(e) => optionSelect(e.target.value)}
              >
                <FormControlLabel value="UPI" control={<Radio />} label="UPI" />
                <FormControlLabel
                  value="Credit/Debit Cards"
                  control={<Radio />}
                  label="Credit/Debit Cards"
                />
                <FormControlLabel
                  value="Cash on Delivery"
                  control={<Radio />}
                  label="Cash on Delivery"
                />
              </RadioGroup>
            </FormControl>
          </div>
        )}
        <div className="px-3">
          {loading && (
            <div>
              <div className="loader"></div>
            </div>
          )}
          {upi && (
            <div className="d-flex flex-column align-items-center">
              <img
                src="/uploads/qrcode.png"
                alt="scaning not found!"
                style={{ height: "200px", width: "200px" }}
              />
              <p>Scan to pay</p>
              <img
                src="/uploads/paymenyoption.png"
                alt="paymentlogo not fount"
                style={{ height: "100px" }}
              />
            </div>
          )}
          {cdCard && (
            <div className="my-4">
              <h2 className="text-center font-semibold mb-4">
                Credit/Debit Card Details
              </h2>
              <FormControl>
                <RadioGroup
                  className="d-flex flex-row justify-content-start  "
                  name="radio-buttons-group"
                  value={cardCompany}
                  onChange={(e) => setCardCompany(e.target.value)}
                >
                  <FormControlLabel
                    value="masterCard"
                    control={<Radio />}
                    label={
                      <img
                        src="/uploads/card/masterCard.png"
                        alt="MasterCard"
                        style={{ height: "35px", width: "auto" }}
                      />
                    }
                  />
                  <FormControlLabel
                    value="Rupay"
                    control={<Radio />}
                    label={
                      <img
                        src="/uploads/card/Rupay.png"
                        alt="MasterCard"
                        style={{ height: "35px", width: "auto" }}
                      />
                    }
                  />
                  <FormControlLabel
                    value="visa"
                    control={<Radio />}
                    label={
                      <img
                        src="/uploads/card/visa.png"
                        alt="MasterCard"
                        style={{ height: "35px", width: "auto" }}
                      />
                    }
                  />
                </RadioGroup>
              </FormControl>
              {errors.cardCompany && (
                <p style={{ fontFamily: "sans-serif", color: "red" }}>
                  Company not select
                </p>
              )}
              <div className="space-y-4">
                <TextField
                  className="my-2"
                  fullWidth
                  label="Card Number"
                  variant="outlined"
                  type="text"
                  value={cardNumber}
                  onChange={(e) =>
                    setCardNumber(e.target.value.replace(/\D/g, ""))
                  } // digits only
                  inputProps={{ maxLength: 16 }}
                  error={!!errors.cardNumber}
                  helperText={errors.cardNumber}
                />
                <TextField
                  fullWidth
                  className="my-2"
                  label="Cardholder Name"
                  variant="outlined"
                  type="text"
                  value={cardholderName}
                  onChange={(e) =>
                    setCardholderName(e.target.value.replace(/[^A-Za-z ]/g, ""))
                  }
                  error={!!errors.cardholderName}
                  helperText={errors.cardholderName}
                />
                <div className="flex space-x-4">
                  <TextField
                    label="Expiry Date"
                    variant="outlined"
                    type="text"
                    className="w-1/2"
                    inputProps={{ maxLength: 5 }}
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    error={!!errors.expiryDate}
                    helperText={errors.expiryDate}
                  />
                  <TextField
                    label="CVV"
                    variant="outlined"
                    type="number"
                    className="w-1/2"
                    inputProps={{ maxLength: 4 }}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    error={!!errors.cvv}
                    helperText={errors.cvv}
                  />
                </div>
              </div>
            </div>
          )}
          {cod && (
            <div className="my-4">
              <h3>Order Details</h3>
              <p>
                <span>id</span> : {details.id}
              </p>
              <p>
                <span>Payment Method</span> : {selectedOption}
              </p>
              <p>
                <span>username</span> : {details.username}
              </p>
              <p>
                <span>Email</span> : {details.email}
              </p>
              <TextField
                required
                fullWidth
                className="my-2"
                label="phone_number"
                variant="outlined"
                type="number"
                value={details.phone_number}
                onChange={(e) => {
                  const updatedDetails = { ...details };
                  updatedDetails.phone_number = e.target.value;
                  setDetails(updatedDetails);
                }}
                inputProps={{ maxLength: 10 }}
                error={!!errors.phone_number}
                helperText={errors.phone_number}
              />
              <TextField
                required
                fullWidth
                className="my-2"
                label="address"
                variant="outlined"
                type="text"
                value={details.address}
                onChange={(e) => {
                  const updatedDetails = { ...details };
                  updatedDetails.address = e.target.value;
                  setDetails(updatedDetails);
                }}
                inputProps={{ maxLength: 100 }}
                multiline
                rows={4}
                error={!!errors.address}
                helperText={errors.address}
              />
            </div>
          )}
          {(upi || cdCard || cod) && (
            <div className="d-flex flex-column my-3" onClick={sendOrder}>
              <button className="btn btn-success">Order Now </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BasketRightSide;
