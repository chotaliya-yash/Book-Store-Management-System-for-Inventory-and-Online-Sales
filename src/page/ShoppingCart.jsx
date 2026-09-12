import React, { useState, useEffect } from "react";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import ProductCardShoppingCart from "../components/ProductCardShoppingCart";

const ShoppingCart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nextProcess, setNextProcess] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("UPI");
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
  });
  // const [gstNumbar, setGstNumber] = useState();
  // const [invoice, setInvoice] = useState(false);

  // Dynamic Handler for Shipping Form Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Fetch Cart Items from Backend on component mount
  useEffect(() => {
    fetch("http://localhost:8080/api/user/cart", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          throw new Error("401: Unauthorized. Please log in again.");
        }
        if (res.status === 403) {
          throw new Error(
            "403: Forbidden. You do not have access to this cart.",
          );
        }
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setCartItems(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching cart:", err);

        if (err.message.includes("401")) {
          alert("Your session has expired. Please log in.");
          window.location.href = "/login";
        } else if (err.message.includes("403")) {
          alert("Access Denied: Customer role required.");
          window.location.href = "/";
        } else {
          alert("Failed to load cart items.");
        }

        setLoading(false);
      });
  }, []);

  // Handle Quantity Change (PUT API integration)
  const handleUpdateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    fetch(`http://localhost:8080/api/user/cart/item/${itemId}/${newQuantity}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (res.ok) {
          setCartItems((prevItems) =>
            prevItems.map((item) =>
              item.cartItem === itemId
                ? { ...item, quantity: newQuantity }
                : item,
            ),
          );
        }
      })
      .catch((err) => console.error("Error updating quantity:", err));
  };

  // Handle Remove Item (DELETE API integration)
  const handleRemoveItem = (itemId) => {
    fetch(`http://localhost:8080/api/user/cart/items/${itemId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (res.ok) {
          setCartItems((prevItems) =>
            prevItems.filter((item) => item.cartItem !== itemId),
          );
        }
      })
      .catch((err) => console.error("Error deleting item:", err));
  };

  const fetchUserData = () => {
    setNextProcess(true);
    fetch("http://localhost:8080/api/user/orderuserdetails", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        }
      })
      .then((data) => {
        setUserData({
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          city: data.city || "",
          state: data.state || "",
        });
      })
      .catch((err) => console.error("Error fetching user details:", err));
  };

  const placeOrder = () => {
    if (!userData.name || !userData.address || !userData.phone) {
      alert("Please fill in all shipping details before placing order.");
      return;
    }

    fetch("http://localhost:8080/api/user/order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
      body: JSON.stringify({
        shippingAddress: {
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
          address: userData.address,
          city: userData.city,
          state: userData.state,
          paymentMethod: selectedPaymentMethod,
          amount: total,
          shippingCost: shipping,
        },
        ProductDTO: cartItems,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to create order");
        return res.text();
      })
      .then(() => {
        alert("Order placed successfully!");
        // Redirect or reset cart state here
        window.location.href = "/orders";
      })
      .catch((err) => {
        console.error("Error creating order:", err);
        alert("Failed to place order. Please try again.");
      });
  };

  // Calculations
  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 99; // Free shipping over ₹999
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 container mx-auto">
      <div className="max-w-7xl mx-auto">
        <h3 className="text-2xl font-bold text-gray-900 my-3 flex items-center gap-2">
          <ShoppingBag className="text-blue-600" />
          Your Shopping Cart ({cartItems.length} items)
        </h3>

        {cartItems.length === 0 ? (
          <div className="text-center bg-white rounded-xl shadow-sm border border-gray-100 p-12">
            <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg mb-4">
              Your cart is completely empty.
            </p>
            <a
              href="/products"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition"
            >
              Continue Shopping
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left Column: Product Cards */}
            <div className="d-flex justify-content-start flex-wrap gap-4 mb-4 lg:col-span-2">
              {cartItems.map((item) => (
                <div key={item.id} style={{ width: "200px" }}>
                  <ProductCardShoppingCart
                    product={item}
                    onUpdateQuantity={handleUpdateQuantity}
                    onRemove={handleRemoveItem}
                  />
                </div>
              ))}
            </div>

            {/* Right Column: Order Summary & Checkout Form */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6 p-3">
              <div style={{ maxWidth: "400px" }}>
                <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Total items:</span>
                    <span style={{ fontWeight: "bold" }}>
                      {cartItems.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Estimated Shipping:</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600 font-medium">FREE</span>
                      ) : (
                        `₹${shipping}`
                      )}
                    </span>
                  </div>

                  {shipping > 0 && (
                    <div className="alert alert-success mt-2" role="alert">
                      💡 Add <b>₹{999 - subtotal}</b> more for FREE shipping!
                    </div>
                  )}

                  <hr className="my-2 border-gray-100" />
                  <div
                    className="flex justify-between pt-1"
                    style={{ fontWeight: "bold" }}
                  >
                    <span>Total Amount: ₹{total}</span>
                  </div>
                </div>

                {nextProcess ? (
                  <div className="mt-4 pt-4 border-t">
                    {/* Shipping Info Form */}
                    <h3 className="font-semibold text-gray-800 mb-3">
                      Shipping Details
                    </h3>
                    <div className="d-flex flex-column gap-2 mb-4 text-sm">
                      <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        value={userData.name}
                        onChange={handleInputChange}
                        className="form-control p-2 border rounded"
                        required
                      />
                      <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={userData.email}
                        onChange={handleInputChange}
                        className="form-control p-2 border rounded"
                        required
                      />
                      <input
                        type="tel"
                        name="phone"
                        placeholder="Phone Number"
                        value={userData.phone}
                        onChange={handleInputChange}
                        className="form-control p-2 border rounded"
                        required
                      />
                      <textarea
                        name="address"
                        placeholder="Street Address"
                        value={userData.address}
                        onChange={handleInputChange}
                        className="form-control p-2 border rounded"
                        rows="2"
                        required
                      />
                      <div className="d-flex gap-2">
                        <input
                          type="text"
                          name="city"
                          placeholder="City"
                          value={userData.city}
                          onChange={handleInputChange}
                          className="form-control p-2 border rounded w-50"
                          required
                        />
                        <input
                          type="text"
                          name="state"
                          placeholder="State"
                          value={userData.state}
                          onChange={handleInputChange}
                          className="form-control p-2 border rounded w-50"
                          required
                        />
                      </div>
                      {/* <div className="d-flex flex-column gap-2">
                        <div className="d-flex align-items-center gap-2">
                          <input
                            type="radio"
                            id="payment-invoice"
                            value="invoice"
                            checked={invoice}
                            onChange={() => {
                              setInvoice(!invoice);
                            }}
                          />
                          <label htmlFor="payment-invoice" className="mb-0">
                            Invoice Required
                          </label>
                        </div> */}

                        {/* Conditional GST Number Input */}
                        {/* {invoice && (
                          <input
                            type="text"
                            name="gstNumber"
                            placeholder="Enter GST Number"
                            value={gstNumbar || ""}
                            onChange={(e) => setGstNumber(e.target.value)}
                            className="form-control p-2 border rounded w-100"
                            required
                          />
                        )} */}
                      {/* </div> */}
                    </div>

                    {/* Item Breakdown */}
                    <h4 className="font-semibold text-gray-800 mb-2">
                      Item Breakdown
                    </h4>
                    {cartItems.map((item) => (
                      <div
                        key={item.id}
                        className="d-flex align-items-center justify-content-between my-1 text-sm text-gray-600"
                      >
                        <span>
                          {item.name} ({item.price} x {item.quantity})
                        </span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                    <hr className="my-3" />

                    {/* Payment Selection */}
                    <div className="payment-selection mt-3">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        Select Payment Method
                      </h3>
                      {selectedPaymentMethod}
                      <div className="option-group d-flex flex-column gap-2">
                        <label className="payment-option d-flex align-items-start gap-2 p-2 border rounded cursor-pointer">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="UPI"
                            checked={selectedPaymentMethod === "UPI"}
                            onChange={(e) =>
                              setSelectedPaymentMethod(e.target.value)
                            }
                          />
                          <div className="option-content">
                            <span className="title font-medium block">
                              UPI (Google Pay, PhonePe, Paytm)
                            </span>
                            <span className="desc text-xs text-gray-500 block">
                              Instant & secure payment via any UPI app
                            </span>
                          </div>
                        </label>

                        <label className="payment-option d-flex align-items-start gap-2 p-2 border rounded cursor-pointer">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="COD"
                            checked={selectedPaymentMethod === "COD"}
                            onChange={(e) =>
                              setSelectedPaymentMethod(e.target.value)
                            }
                          />
                          <div className="option-content">
                            <span className="title font-medium block">
                              Cash on Delivery (COD)
                            </span>
                            <span className="desc text-xs text-gray-500 block">
                              Pay with cash when your order arrives
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>

                    <button
                      className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-xl transition shadow-sm btn btn-success"
                      onClick={() => placeOrder()}
                    >
                      Place Order (₹{total})
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fetchUserData()}
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 group shadow-sm btn btn-primary"
                  >
                    Proceed to Checkout
                    <ArrowRight
                      size={16}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShoppingCart;
