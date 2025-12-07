import express from "express";
import cors from "cors";
import pg from "pg";
import bodyParser from "body-parser";
import bcrypt from "bcrypt";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
const app = express();
const port = 5000;
const saltRounds = 10;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: "user_info",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 5,
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/uploads", express.static("uploads"));

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "bookshop",
  password: "123",
  port: 5432,
});

db.connect()
  .then(() => console.log("Connected to PostgreSQL database!"))
  .catch((err) => console.error("Error connecting to the database:", err));

// Fix: Use Passport's built-in check
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized. Please log in." });
};

app.get("/checkAuthenticated", (req, res) => {
  if (req.isAuthenticated()) {
    res.status(200).json({ message: "Authenticated", user: req.user });
  } else {
    res.status(401).json({ message: "Not logged in" });
  }
});

app.get("/api/search", async (req, res) => {
  const { q } = req.query; // frontend will send ?q=searchText

  if (!q) {
    return res.status(400).json({ message: "Search query is required" });
  }

  try {
    const searchQuery = `
      SELECT id , book_name , author_name , category 
      FROM books 
      WHERE book_name ILIKE $1 OR author_name ILIKE $1 OR category ILIKE $1
    `;
    const values = [`%${q}%`];

    const result = await db.query(searchQuery, values);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "No books found" });
    }

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/searchImage", async (req, res) => {
  console.log("/api/searchImage");
  try {
    const searchimage = await db.query(
      `SELECT id, book_name, image_path FROM public.books where bestselling = true;`
    );

    if (searchimage.rowCount === 0) {
      return res.status(404).json({ message: "No books found" });
    }
    res.status(200).json(searchimage.rows);
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/category", isAuthenticated, async (req, res) => {
  try {
    const data = await db.query("select * from books");

    const bookMark = await db.query(
      "select bookmark from users where id = $1",
      [req.user.id]
    );

    if (data.rows.length === 0) {
      return res.status(404).json({ message: "data not found" });
    }

    let formattedBooks = data.rows;

    if (bookMark.rowCount > 0 && Array.isArray(bookMark.rows[0].bookmark)) {
      const mark = bookMark.rows[0].bookmark;

      formattedBooks = formattedBooks.map((book) => {
        const isBookmarked = mark.includes(String(book.id)); // works if mark is an array
        return {
          ...book,
          isBookmarked,
        };
      });
    } else {
      // if no bookmark or null, just add isBookmarked: false
      formattedBooks = formattedBooks.map((book) => ({
        ...book,
        isBookmarked: false,
      }));
    }

    res.status(200).json(formattedBooks);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// basket put-update
app.put("/api/basket/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;
  const { updateType } = req.body;
  console.log("basket update with book id is " + id);

  try {
    // 1. Fetch the user's current basket from the database
    // Use a different variable name for the database result to avoid conflict
    const dbResult = await db.query(
      "SELECT basket_id FROM users WHERE id = $1",
      [req.user.id]
    );

    // 2. Check if the user exists
    if (dbResult.rowCount === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    // 3. Get the current basket_id array, defaulting to an empty array
    let basketid = dbResult.rows[0].basket_id || [];

    if (updateType === "remove") {
      // Check if the item is in the basket before trying to remove it
      if (basketid.includes(id)) {
        basketid = basketid.filter((item) => item !== id);
      }
    } else if (updateType === "add") {
      if (!basketid.includes(id)) {
        basketid = [...basketid, id];
      }
    } else {
      return res.status(400).json({ message: "Invalid updateType provided." });
    }

    // Sort the array before storing it
    basketid.sort();

    // 5. Update the user's record with the new basket array
    await db.query("UPDATE users SET basket_id = $1 WHERE id = $2;", [
      basketid,
      req.user.id,
    ]);
    if (updateType == "remove") {
      res.status(200).json({
        message: "Item successfully removed from basket!",
        basket: basketid,
        status: false,
      });
    } else {
      res.status(200).json({
        message: "Item successfully add from basket!",
        basket: basketid,
        status: true,
      });
    }
  } catch (error) {
    console.error("Database error:", error);
    return res.status(500).json({
      message: "Database error: Could not update record.",
    });
  }
});

app.get("/api/basket", isAuthenticated, async (req, res) => {
  try {
    const userBasket = await db.query(
      "select basket_id from users where id = $1",
      [req.user.id]
    );

    if (userBasket.rowCount === 0) {
      return res.status(401).json({ message: "User not found." });
    }

    if (userBasket.rows[0].basket_id == 0) {
      return res.status(404).json({ message: "Not Any Book in you Basket" });
    }
    const basketid = userBasket.rows[0].basket_id;

    const bookData = await db.query("select * from Books where id = ANY($1)", [
      basketid,
    ]);

    if (bookData.rowCount == 0) {
      return res.status(404).json({ message: "Not Any Book in you Basket" });
    }

    res.status(200).json(bookData.rows);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.put("/savelist/:Bookid", isAuthenticated, async (req, res) => {
  const { Bookid } = req.params;
  const { mark } = req.body;
  console.log(`user id info : ${req.user.id}`);
  console.log(`Received PUT request for item Bookid: ${Bookid}`);
  console.log(`New bookmark state (mark): ${mark}`);

  // 1. Validate the input 'mark' value
  if (typeof mark !== "boolean") {
    return res
      .status(400)
      .json({ message: 'Invalid "mark" value. Must be a boolean.' });
  }

  try {
    // 2. Fetch the current user record to get the bookmark array
    const selectQuery = "SELECT bookmark FROM users WHERE id = $1";
    const selectResult = await db.query(selectQuery, [req.user.id]);

    if (selectResult.rowCount === 0) {
      return res.status(404).json({ message: `User not found.` });
    }

    const currentBookMark = selectResult.rows[0].bookmark || [];
    let newBookMark;

    // 3. Conditionally add or remove the Bookid from the array
    if (mark) {
      // If 'mark' is true and the Bookid is not already in the array, add it.
      if (!currentBookMark.includes(Bookid)) {
        newBookMark = [...currentBookMark, Bookid];
      } else {
        // If it's already there, keep the array as is.
        newBookMark = currentBookMark;
      }
    } else {
      // If 'mark' is false, filter out the Bookid.
      newBookMark = currentBookMark.filter((item) => item !== Bookid);
    }

    newBookMark.sort();

    // 5. Update the bookmark array in the database
    const updateQuery = "UPDATE users SET bookmark = $1 WHERE id = $2;";
    const updateValues = [newBookMark, req.user.id];
    await db.query(updateQuery, updateValues);

    // 6. Send a single, final success response
    return res.status(200).json({
      message: `Bookmark status for Book ID ${Bookid} updated to ${mark}.`,
    });
  } catch (error) {
    console.error("Database error:", error);
    return res
      .status(500)
      .json({ message: "Database error: Could not update record." });
  }
});

app.post("/api/createdetails", async (req, res) => {
  const { FullName, Dob, Phone, Email, Password } = req.body;
  console.log(`Attempting to create user: ${FullName}, ${Email}`);

  try {
    const check = await db.query("SELECT * FROM users WHERE email = $1;", [
      Email,
    ]);
    if (check.rows.length > 0) {
      console.log(`Email already registered: ${Email}`);
      return res.status(409).json({
        message:
          "This email is already registered. Please use a different email or sign in.",
      });
    } else {
      bcrypt.hash(Password, saltRounds, async (err, hash) => {
        if (err) {
          console.error("error hashing password : ", err);
          return res.status(500).json({ message: "Error creating user." });
        } else {
          console.log("hash password : ", hash);
          const insertResponse = await db.query(
            "INSERT INTO users (username, dob, email, password, phone_number) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [FullName, Dob, Email, hash, Phone]
          );
          console.log(`Account created successfully for: ${Email}`);
          return res.status(201).json({
            message: "Account created successfully!",
            user: insertResponse.rows[0],
          });
        }
      });
    }
  } catch (error) {
    console.error("Database operation error:", error);
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A user with this email or phone number already exists.",
      });
    } else {
      return res.status(500).json({
        message: "An internal server error occurred. Please try again later.",
        errormessage: error.message,
      });
    }
  }
});

// Fix: Use passport.authenticate for login
app.post("/api/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      console.error("Passport authentication error:", err);
      return next(err);
    }
    if (!user) {
      console.log("not user");
      return res.status(401).json({ message: info.message });
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) {
        console.error("Login error:", loginErr);
        return next(loginErr);
      }
      console.log("/api/login Login successful.");
      return res
        .status(200)
        .json({ message: "Login successful", user: req.user });
    });
  })(req, res, next);
});

app.post("/api/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.clearCookie("connect.sid");
    req.session.destroy(() => {
      res.status(200).json({ message: "Logged out successfully" });
    });
  });
});

//profile
app.get("/api/profile", isAuthenticated, (req, res) => {
  if (req.user) {
    res.status(200).json({
      id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      phone_number: req.user.phone_number,
      address: req.user.address,
    });
  } else {
    res.status(404).json({ message: "User profile not found." });
  }
});

app.put("/api/profile", isAuthenticated, async (req, res) => {
  const { username, phone, email } = req.body;
  console.log("put /api/profile");
  try {
    const checkEmailResponse = await db.query(
      `SELECT id FROM public.users WHERE email = $1 AND id != $2`,
      [email, req.user.id]
    );

    if (checkEmailResponse.rowCount > 0) {
      return res
        .status(409)
        .json({ message: "That email is already in use by another account." });
    }

    const dbResponse = await db.query(
      `UPDATE public.users 
       SET username = $1, phone_number = $2, email = $3 
       WHERE id = $4 
       RETURNING *;`,
      [username, phone, email, req.user.id]
    );

    if (dbResponse.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "User not found or no changes applied." });
    }

    const updatedUser = dbResponse.rows[0];

    req.login(updatedUser, (err) => {
      if (err) {
        console.error("Error refreshing session:", err);
        return res.status(500).json({ message: "Failed to refresh session." });
      }

      return res.status(200).json({
        message: "Profile updated successfully!",
        user: updatedUser,
      });
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return res.status(500).json({
      message: " Internal server error while updating profile.",
      error: error.message,
    });
  }
});

app.get("/protected", isAuthenticated, (req, res) => {
  res.json({ message: `Welcome ${req.user.username}, you are logged in!` });
});

app.get("/api/bookmark", isAuthenticated, async (req, res) => {
  try {
    // 1. Fetch the user's record to get their bookmarked IDs
    const userResult = await db.query(
      "SELECT bookmark FROM users WHERE id = $1",
      [req.user.id]
    );

    // If the user is not found, return 404
    if (userResult.rowCount === 0) {
      return res.status(404).json({ message: "User not found." });
    }

    // Ensure bookMarkIds is always an array, even if bookmark is null or undefined
    const bookMarkIds = userResult.rows[0].bookmark || [];

    // If there are no bookmarked IDs, return an empty array
    if (bookMarkIds.length === 0) {
      return res.status(200).json([]);
    }

    // Fetch book data using the bookmarked IDs
    const booksQuery = "SELECT * FROM books WHERE id = ANY($1)";
    const bookData = await db.query(booksQuery, [bookMarkIds]);

    // If no books are found for the given IDs (though unlikely if bookMarkIds is not empty and valid)
    if (bookData.rowCount === 0) {
      return res.status(200).json([]);
    }

    // Format the book data to include an 'isBookmarked' flag
    const formattedBooks = bookData.rows.map((book) => {
      return {
        ...book,
        isBookmarked: true,
      };
    });

    res.status(200).json(formattedBooks);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get("/typeCategory", isAuthenticated, async (req, res) => {
  try {
    const data = await db.query(
      "select category from books GROUP BY category;"
    );
    if (data.rows.length === 0) {
      return res.status(404).json({ message: "No categories found." });
    }
    res.json(data.rows);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.post("/api/order", isAuthenticated, async (req, res) => {
  const {
    phone_number,
    order_date,
    total_amount,
    payment_method,
    book_id, // ✅ array of objects: [{id, book_name, price}]
    address,
    transaction,
    coupon_applied,
    discount_amount,
  } = req.body;

  console.log("Incoming order body:", req.body);
  console.log("Authenticated user:", req.user);

  const reference_id =
    new Date().getFullYear() +
    "000" +
    new Date().getDate() +
    Math.floor(Math.random() * 10000);

  const delivery_date = new Date(order_date);
  delivery_date.setDate(delivery_date.getDate() + 2);

  const status = "Processing";

  try {
    // 1. ✅ Update user phone & address
    const addressUpdate = await db.query(
      "UPDATE public.users SET phone_number=$1, address=$2 WHERE id=$3 RETURNING *",
      [phone_number, address, req.user.id]
    );

    if (addressUpdate.rowCount === 0) {
      return res.status(404).json({ message: "User information not found" });
    }

    // 2. ✅ Extract book IDs from incoming objects
    const bookIds = book_id.map((b) => b.id);

    // 3. ✅ Check stock availability
    const stockCheck = await db.query(
      `SELECT id, book_name, stock 
       FROM public.books 
       WHERE id = ANY($1);`,
      [bookIds]
    );

    const outOfStock = stockCheck.rows.filter((b) => b.stock <= 0);
    if (outOfStock.length > 0) {
      return res.status(400).json({
        message: `Some books are out of stock: ${outOfStock
          .map((b) => b.book_name)
          .join(", ")}`,
      });
    }

    // 4. ✅ Deduct stock and update status
    await db.query(
      `UPDATE public.books
       SET stock = stock - 1,
           status = CASE WHEN stock - 1 > 0 THEN 'available' ELSE 'not available' END
       WHERE id = ANY($1);`,
      [bookIds]
    );

    // 5. ✅ Insert order
    const queryText = `
      INSERT INTO public.orders(
        reference_id, customer_id, order_date, delivery_date, total_amount,
        payment_method, book_id, address, transaction_info, status, coupon_applied , discount_amount
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, $11, $12) RETURNING *;
    `;

    const orderResponse = await db.query(queryText, [
      reference_id,
      req.user.id,
      order_date,
      delivery_date,
      total_amount,
      payment_method,
      JSON.stringify(book_id),
      address,
      JSON.stringify(transaction),
      status,
      coupon_applied,
      discount_amount,
    ]);

    if (orderResponse.rowCount === 0) {
      return res.status(400).json({ message: "Order not created" });
    }

    // 6. ✅ Remove purchased books from basket_id (array)
    const basketUpdate = await db.query(
      `UPDATE public.users
   SET basket_id = '{}'::int[]
   WHERE id = $1
   RETURNING basket_id;`,
      [req.user.id]
    );

    return res.status(200).json({
      message:
        "Your order will be delivered in 2 days. Your basket has been updated.",
      order: orderResponse.rows[0],
      updatedBasket: basketUpdate.rows[0]?.basket_id || [],
    });
  } catch (error) {
    console.error("Database error:", error);
    return res.status(500).json({ error: error.message });
  }
});

app.put("/api/ordercancel", isAuthenticated, async (req, res) => {
  const { q } = req.query;
  console.log("Reference ID : ", q);

  if (!q) {
    return res.status(400).json({ message: "Reference ID is required." });
  }

  try {
    const orderInfo = await db.query(
      `select book_id from orders where reference_id = $1`,
      [q]
    );

    if (orderInfo.rowCount === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    const bookIds = orderInfo.rows[0].book_id.map((b) => b.id);
    if (bookIds.length > 0) {
      await db.query(
        `UPDATE public.books 
         SET 
           stock = stock + 1, 
           status = CASE 
                      WHEN stock + 1 > 0 THEN 'available' 
                      ELSE 'not available' 
                    END
         WHERE id = ANY($1::int[])`,
        [bookIds]
      );
      console.log(`Stock successfully restored for ${bookIds.length} items.`);
    }

    const result = await db.query(
      "UPDATE public.orders SET status = 'Cancel' WHERE reference_id = $1 AND customer_id = $2 RETURNING *;",
      [q, req.user.id]
    );

    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "Order not found or already cancelled." });
    }

    return res.status(200).json({
      message: "Order cancelled successfully and stock restored.",
      order: result.rows[0],
    });
  } catch (error) {
    console.error("Error cancelling order and restoring stock:", error);
    return res.status(500).json({
      message: "Internal server error while canceling order.",
      error: error.message,
    });
  }
});

app.get("/api/bookfulldes/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;
  console.log("/api/bookfulldes/ ", id);
  try {
    const userBasket = await db.query(
      "select basket_id , bookmark from users where id = $1",
      [req.user.id]
    );
    if (userBasket.rowCount === 0) {
      return res.status(401).json({ message: "User not found." });
    }
    const basketIds = userBasket.rows[0].basket_id || [];
    const bookMarkIds = userBasket.rows[0].bookmark || [];

    const response = await db.query(`SELECT b.*
FROM books b
JOIN books b2 ON b.category = b2.category
WHERE b2.id = ${id}`);
    if (response.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }
    const bookData = response.rows;
    let formattedBooks;
    formattedBooks = bookData.map((book) => {
      const basket = basketIds.includes(String(book.id));
      const bookmark = bookMarkIds.includes(String(book.id));
      return {
        ...book,
        isBasket: basket,
        isBookmarked: bookmark,
      };
    });

    res.status(200).json(formattedBooks);
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/orderstatus/:status", isAuthenticated, async (req, res) => {
  const { status } = req.params;
  // orders
  if (status === "order") {
    console.log("12");
    try {
      const response = await db.query(
        "select * from orders where customer_id = $1 and status IN ('Processing','Shipping') ORDER BY order_date DESC;",
        [req.user.id]
      );
      if (response.rowCount === 0) {
        res.status(404).json({ message: "current not any order found" });
      }
      res.status(200).json(response.rows);
    } catch (error) {
      console.log(error);
      console.error("Database error:", error);

      if (error.code === "ECONNREFUSED") {
        return res.status(503).json({ message: "Database connection failed." });
      }

      if (error.code === "22P02") {
        // Invalid text representation (e.g. wrong datatype for ID)
        return res.status(400).json({ message: "Invalid input format." });
      }

      // Default fallback
      return res.status(500).json({ message: "Internal Server Error." });
    }
  } else if (status === "orderhistory") {
    // orderhistory
    try {
      const response = await db.query(
        "select * from orders where customer_id = $1 and status IN ('Delivery','Cancel') ORDER BY created_at DESC;",
        [req.user.id]
      );
      if (response.rowCount === 0) {
        res.status(404).json({ message: "current not any order found" });
      }
      res.status(200).json(response.rows);
    } catch (error) {
      console.log(error);
      console.error("Database error:", error);

      if (error.code === "ECONNREFUSED") {
        return res.status(503).json({ message: "Database connection failed." });
      }

      if (error.code === "22P02") {
        // Invalid text representation (e.g. wrong datatype for ID)
        return res.status(400).json({ message: "Invalid input format." });
      }

      // Default fallback
      return res.status(500).json({ message: "Internal Server Error." });
    }
  } else {
    console.log("not ok");
    res.status(400).json({ message: "bad Request - invalid parameters" });
  }
});

// bill view
app.get("/billdetails", isAuthenticated, async (req, res) => {
  const { refId } = req.query;

  if (!refId) {
    return res.status(403).json({ message: "Reference ID is required." });
  }

  try {
    const response = await db.query("SELECT * FROM users WHERE id = $1", [
      req.user.id,
    ]);
    if (response.rowCount === 0) {
      return res.status(404).json({ message: "User not found!" });
    }

    const orderDetail = await db.query(
      "SELECT * FROM orders WHERE customer_id = $1 AND reference_id = $2",
      [req.user.id, refId]
    );
    if (orderDetail.rowCount === 0) {
      return res.status(404).json({ message: "Order not found!" });
    }

    const userD = response.rows[0];
    const orderD = orderDetail.rows[0];
    const orderData = { ...userD, ...orderD };

    return res.status(200).json(orderData);
  } catch (error) {
    console.error("Error fetching bill details:", error);
    return res.status(500).json({
      message: "Internal server error while fetching bill details.",
      error: error.message,
    });
  }
});

app.get("/api/Bookreview", isAuthenticated, async (req, res) => {
  const { BookId } = req.query;
  console.log("/api/Bookreview " + BookId);
  if (!BookId) {
    return res.status(403).json({ message: "Book ID is required." });
  }
  try {
    const response = await db.query(
      "SELECT * FROM public.book_reviews WHERE book_id = $1 ORDER BY created_date DESC",
      [BookId]
    );

    // If no reviews are found, return a 404.
    if (response.rowCount === 0) {
      return res.status(404).json({ message: "No reviews available" });
    }

    const reviewData = response.rows;

    // 2. Extract unique customer IDs from the fetched review data.
    // This avoids a second, redundant database query.
    const uniqueUserIDs = [...new Set(reviewData.map((r) => r.customer_id))];

    // 3. Fetch the usernames for the unique IDs.
    // The `IN` clause is correctly formed with multiple placeholders.
    const placeholders = uniqueUserIDs.map((_, i) => `$${i + 1}`).join(",");
    const userQuery = `SELECT id, username FROM public.users WHERE id IN (${placeholders});`;
    const userResult = await db.query(userQuery, uniqueUserIDs);

    // 4. Create a map for quick username lookup.
    // This is much more efficient than searching for a name for each review.
    const usersMap = userResult.rows.reduce((map, user) => {
      map[user.id] = user.username;
      return map;
    }, {});

    // 5. Format the review data by adding the customer name.
    const formattedReviews = reviewData.map((r) => {
      const name = usersMap[r.customer_id] || "Unknown User";
      const edit = r.customer_id === req.user.id ? true : false;
      return {
        ...r,
        customer_name: name,
        canDelete: edit,
      };
    });

    // 6. Send the final, formatted data in the response.
    return res.status(200).json(formattedReviews);
  } catch (error) {
    console.error("Error fetching bill details:", error);
    return res.status(500).json({
      message: "Internal server error while fetching bill details.",
      error: error.message,
    });
  }
});

app.post("/api/Bookreview", isAuthenticated, async (req, res) => {
  const { BookId } = req.query;
  const { Text, Rating } = req.body;

  if (!BookId) {
    return res.status(403).json({ message: "Book ID is required." });
  }

  try {
    // ✅ Check if the book exists in books table
    const bookResponse = await db.query(
      "SELECT book_name, author_name FROM public.books WHERE id = $1",
      [BookId]
    );

    if (bookResponse.rowCount === 0) {
      return res.status(404).json({ message: "Book ID is not valid." });
    }

    const data = bookResponse.rows[0];

    // ✅ Insert review into book_reviews
    const insertResponse = await db.query(
      `INSERT INTO public.book_reviews 
        (customer_id, book_id, book_name, book_author, rating, review_text, created_date) 
       VALUES ($1, $2, $3, $4, $5, $6, NOW()) 
       RETURNING *;`,
      [req.user.id, BookId, data.book_name, data.author_name, Rating, Text]
    );

    return res.status(200).json({
      message: "Review added successfully!",
      review: insertResponse.rows[0],
    });
  } catch (error) {
    console.error("Error adding review:", error);
    return res.status(500).json({
      message: "Internal server error while adding review.",
      error: error.message,
    });
  }
});

app.delete("/api/Bookreview", isAuthenticated, async (req, res) => {
  const { review_id, book_id } = req.body;

  try {
    const deleteResponse = await db.query(
      "DELETE FROM book_reviews WHERE review_id = $1 AND customer_id = $2 AND book_id = $3;",
      [review_id, req.user.id, book_id]
    );

    if (deleteResponse.rowCount > 0) {
      return res.status(200).json({ message: "Review deleted successfully." });
    } else {
      return res.status(403).json({
        message:
          "You are not authorized to delete this review or it does not exist.",
      });
    }
  } catch (error) {
    console.error("Error deleting review:", error);
    return res.status(500).json({
      message: "Internal server error while deleting review.",
      error: error.message,
    });
  }
});

app.get("/api/coupon/:code", async (req, res) => {
  const { code } = req.params;
  console.log("Coupon code " + code);
  try {
    const result = await db.query(
      `SELECT * FROM coupon_discount
   WHERE coupon_code = $1
   AND is_active = true
   AND start_date <= NOW()
   AND expiry_date >= NOW()
   LIMIT 1`,
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Coupon not found or expired" });
    }

    const coupon = result.rows[0];
    res.json(coupon);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

passport.use(
  new LocalStrategy(
    {
      usernameField: "Email", // form field name for email
      passwordField: "Password", // form field name for password
    },
    async (Email, Password, done) => {
      try {
        const result = await db.query("SELECT * FROM users WHERE email = $1;", [
          Email,
        ]);
        if (result.rows.length === 0) {
          return done(null, false, { message: "Account not found" });
        }
        if (result.rows[0].is_blocked === true) {
          return done(null, false, {
            message:
              "Your account has been blocked. Please contact support for assistance.",
          });
        }
        const user = result.rows[0];
        const match = await bcrypt.compare(Password, user.password);
        if (!match) {
          return done(null, false, { message: "Incorrect password" });
        }
        console.log("Login successful.");
        return done(null, user);
      } catch (error) {
        console.error("Passport LocalStrategy error:", error);
        return done(error);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
  console.log(user);
});

passport.deserializeUser(async (id, done) => {
  try {
    const result = await db.query("SELECT * FROM users WHERE id = $1;", [id]);
    if (result.rows.length === 0) {
      return done(null, false);
    }
    done(null, result.rows[0]);
  } catch (error) {
    console.error("Passport deserializeUser error:", error);
    done(error, null);
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
