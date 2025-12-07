import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import cors from "cors";
import passport from "passport";
import session from "express-session";
import bcrypt from "bcrypt";
import path, { dirname } from "path";
import { fileURLToPath } from "url";
import fs from "fs"; // Also needed for fs.existsSync and fs.mkdirSync
import multer from "multer"; // Also needed for multer setup
import { Strategy as LocalStrategy } from "passport-local";

const app = express();
const port = 3000;
const saltRounds = 10;

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(
  session({
    secret: "Admin_info",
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

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "bookshop",
  password: "123",
  port: 5432,
});

const connectDb = async () => {
  try {
    await db.connect();
    console.log("Connected to PostgreSQL database!");
  } catch (err) {
    console.error("Error connecting to the database:", err);
  }
};

connectDb();

const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized. Please log in." });
};

const isSupervisor = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === "supervisor") {
    return next();
  }
  return res
    .status(403)
    .json({ message: "Forbidden. Supervisor access only." });
};

app.get("/admin/employee", isSupervisor, async (req, res) => {
  try {
    const employeeInfo = await db.query(
      "select * from admin where role = 'employee'"
    );

    if (employeeInfo.rowCount === 0) {
      return res.status(404).json({ message: "No employees found." });
    }

    return res.status(200).json(employeeInfo.rows);
  } catch (error) {
    console.error("Database error fetching employee list:", error.message);
    return res.status(500).json({ message: "An internal error occurred." });
  }
});

app.put("/admin/employee/:id", isSupervisor, async (req, res) => {
  // 🐛 FIX IS HERE: Remove the destructuring curly braces {id}
  const id = req.params.id;

  const { UserName, Email, Role } = req.body;
  console.log(UserName, Email, Role, id); // Check the value of 'id' here

  try {
    const updateCheck = await db.query(
      `UPDATE public.admin SET username=$1, email=$2, role=$3 WHERE admin_id =$4 RETURNING *;`,
      [UserName, Email, Role, id] // 'id' will now have the correct value
    );

    if (updateCheck.rows.length === 0) {
      return res.status(404).json({
        message: "Admin/Employee not found or no changes made.",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        admin: updateCheck.rows[0],
      },
    });
  } catch (error) {
    console.error("Error updating admin/employee:", error);
    res.status(500).json({
      status: "error",
      message: "Internal Server Error",
      details: error.message,
    });
  }
});

app.put(
  "/admin/employee/change-password/:id",
  isAuthenticated,
  async (req, res) => {
    const id = req.params.id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Both oldPassword and newPassword are required." });
    }
    console.log(
      `id : ${id} , old password : ${oldPassword} , New Password : ${newPassword}`
    );
    try {
      const userRes = await db.query(
        `SELECT password FROM public.admin WHERE admin_id = $1;`,
        [id]
      );

      if (userRes.rows.length === 0) {
        return res.status(404).json({ message: "User not found." });
      }

      const currentHash = userRes.rows[0].password;

      // 3. Verify the old password against the stored hash
      const isMatch = await bcrypt.compare(oldPassword, currentHash);

      if (!isMatch) {
        // IMPORTANT: Use a generic error message for security to prevent timing attacks/user enumeration
        return res.status(401).json({ message: "Invalid credentials." });
      }

      // 4. Hash the new password
      const newHash = await bcrypt.hash(newPassword, saltRounds);

      // 5. Update the user's password hash in the database
      const updateRes = await db.query(
        `UPDATE public.admin SET password = $1 WHERE admin_id = $2 RETURNING admin_id;`,
        [newHash, id]
      );

      // 6. Send success response
      if (updateRes.rows.length > 0) {
        return res.status(200).json({
          status: "success",
          message: "Password updated successfully.",
        });
      }

      return res.status(500).json({ message: "Failed to update password." });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({
        status: "error",
        message: "Internal Server Error",
        details: error.message,
      });
    }
  }
);

app.get("/admin/dashboard", isAuthenticated, async (req, res) => {
  try {
    const totalBooksResult = await db.query("SELECT COUNT(*) FROM books");

    const totalAuthorsResult = await db.query(
      "SELECT COUNT(DISTINCT author_name) FROM books"
    );

    const totalCategoriesResult = await db.query(
      "SELECT COUNT(DISTINCT category) FROM books"
    );

    const totalReviewsResult = await db.query(
      "SELECT COUNT(*) FROM book_reviews"
    );

    const lowStockBooksResult = await db.query(`
      SELECT id, book_name AS title, author_name AS author, stock
      FROM books
      WHERE stock < 10
      ORDER BY stock ASC
      LIMIT 10
    `);

    const recentBooksResult = db.query(`
      SELECT id, book_name, author_name, category, price
      FROM books
      ORDER BY id DESC
      LIMIT 5
    `);

    res.status(200).json({
      user: {
        username: req.user.username, // from isAuthenticated middleware
        email: req.user.email,
      },
      dashboard: {
        totalBooks: parseInt(totalBooksResult.rows[0].count),
        totalAuthors: parseInt(totalAuthorsResult.rows[0].count),
        totalCategories: parseInt(totalCategoriesResult.rows[0].count),
        totalReviews: parseInt(totalReviewsResult.rows[0].count),
        lowStockBooks: lowStockBooksResult.rows,
        recentOrders: recentBooksResult.rows,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ message: "Failed to load dashboard data." });
  }
});
// review
app.get("/admin/reviews", isAuthenticated, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT review_id, book_name, book_author, rating, review_text, created_date
      FROM book_reviews
      ORDER BY created_date DESC
    `);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ message: "Failed to load reviews." });
  }
});

app.delete("/admin/reviews/:id", isAuthenticated, async (req, res) => {
  console.log('review delete');
  try {
    const { id } = req.params;
    const result = await db.query(
      "DELETE FROM book_reviews WHERE review_id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Review not found" });
    }

    res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Error deleting review:", error);
    res.status(500).json({ message: "Failed to delete review." });
  }
});

app.get("/admin/profile", isAuthenticated, (req, res) => {
  res.status(200).json({ message: "Admin profile data", user: req.user });
});

app.get("/admin/Coupon", isSupervisor, async (req, res) => {
  try {
    const getCoupon = await db.query(`
    SELECT * FROM public.coupon_discount ORDER BY coupon_id ASC 
    `);
    if (getCoupon.rowCount === 0) {
      res.status(404).json({ message: "Coupon Code not Found" });
    }
    res.status(200).json(getCoupon.rows);
  } catch (error) {
    // Log the error for debugging purposes
    console.error("Error fetching coupon data:", error);

    // Send a 500 Internal Server Error status
    res.status(500).json({
      message: "Failed to retrieve coupon data from the database.",
      error: error.message,
    });
  }
});

app.delete("/admin/Coupon/:id", isSupervisor, async (req, res) => {
  const couponId = req.params.id;
  try {
    const result = await db.query(
      "DELETE FROM coupon_discount WHERE coupon_id = $1;",
      [couponId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Coupon ID not found." });
    }

    res.status(200).json({ message: "Coupon deleted successfully." });
  } catch (error) {
    console.error("Error deleting coupon:", error);
    res.status(500).json({ message: "Failed to delete coupon." });
  }
});

// PUT/PATCH: /admin/Coupon/:id
app.patch("/admin/Coupon/:id", isSupervisor, async (req, res) => {
  const couponId = req.params.id;
  // Assume you get all updated fields from req.body
  const {
    coupon_code,
    coupon_name,
    start_date,
    expiry_date,
    discount_value,
    discount_type,
    min_order_amount,
    is_active,
  } = req.body;

  try {
    const result = await db.query(
      `UPDATE coupon_discount 
             SET 
                coupon_code = $1, 
                coupon_name = $2, 
                start_date = $3, 
                expiry_date = $4, 
                discount_value = $5, 
                discount_type = $6, 
                min_order_amount = $7, 
                is_active = $8
             WHERE coupon_id = $9
             RETURNING coupon_id;`, // RETURNING ensures we know the update worked
      [
        coupon_code,
        coupon_name,
        start_date,
        expiry_date,
        discount_value,
        discount_type,
        min_order_amount,
        is_active,
        couponId,
      ]
    );

    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "Coupon ID not found for update." });
    }

    res.status(200).json({
      message: "Coupon updated successfully.",
      id: result.rows[0].coupon_id,
    });
  } catch (error) {
    console.error("Error updating coupon:", error);
    res.status(500).json({ message: "Failed to update coupon." });
  }
});

// POST: /admin/Coupon - Creates a new coupon
app.post("/admin/Coupon", isSupervisor, async (req, res) => {
  const {
    coupon_code,
    coupon_name,
    start_date,
    expiry_date,
    discount_value,
    discount_type,
    min_order_amount,
    is_active,
  } = req.body;

  // --- Basic Server-Side Validation ---
  if (!coupon_code || !discount_value || !start_date || !discount_type) {
    return res.status(400).json({
      message:
        "Missing required fields: code, value, type, and start date are mandatory.",
    });
  }

  try {
    const result = await db.query(
      `INSERT INTO coupon_discount (
                coupon_code, 
                coupon_name, 
                start_date, 
                expiry_date, 
                discount_value, 
                discount_type, 
                min_order_amount, 
                is_active
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8
            ) RETURNING *;`, // RETURNING * sends the newly created row back
      [
        coupon_code,
        coupon_name,
        start_date,
        // Use null if expiry_date is provided as an empty string
        expiry_date || null,
        discount_value,
        discount_type,
        min_order_amount,
        is_active,
      ]
    );

    // Success: Respond with 201 Created and the newly created coupon object
    res.status(201).json({
      message: "Coupon created successfully.",
      coupon: result.rows[0],
    });
  } catch (error) {
    console.error("Error creating new coupon:", error);

    // Handle specific unique constraint violation error (if coupon_code exists)
    if (error.code === "23505") {
      return res
        .status(409)
        .json({ message: "Coupon code already exists. Choose a unique code." });
    }

    // Generic database error
    res.status(500).json({
      message: "Failed to create coupon due to a database error.",
      error: error.message,
    });
  }
});
//search books

app.get("/admin/books", isAuthenticated, async (req, res) => {
  const searchQuery = req.query.q;

  try {
    let queryText;
    let values = [];

    if (searchQuery && searchQuery.trim() !== "") {
      // Search with query
      queryText = `
        SELECT *
        FROM books 
        WHERE book_name ILIKE $1 OR author_name ILIKE $1 OR category ILIKE $1
      `;
      values = [`%${searchQuery}%`];
    } else {
      // No search → return all
      queryText = `SELECT * FROM books ORDER BY id ASC `;
    }

    const searchResult = await db.query(queryText, values);

    res.status(200).json(searchResult.rows);
  } catch (err) {
    console.error("Error fetching books:", err);
    res.status(500).json({
      message: "Error fetching books.",
      error: err.message,
    });
  }
});

// fetch book recond

app.get("/admin/books/:id", isAuthenticated, async (req, res) => {
  const bookId = req.params.id;
  if (!bookId) {
    res.status(403).json({ message: "Book id is not required" });
  }
  try {
    const result = await db.query("SELECT * FROM books WHERE id = $1", [
      bookId,
    ]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.log(error.message);
    res
      .status(500)
      .json({ message: "Error fetching book details.", error: error.message });
  }
});

// delete book record
app.delete("/admin/books/:id", isAuthenticated, async (req, res) => {
  const bookId = req.params.id;
  console.log(bookId + "book id to delete");
  if (!bookId) {
    res.status(403).json({ message: "Book id is not required" });
  }
  try {
    const result = await db.query("DELETE FROM books WHERE id = $1", [bookId]);
    if (result.rowCount === 0) {
      res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting book.", error: error.message });
  }
});

// update book recond
app.put("/admin/books/:id", isAuthenticated, async (req, res) => {
  const { id } = req.params;
  const {
    book_name,
    author_name,
    rank,
    type,
    category,
    price,
    discount, // <-- added discount field
    description,
    bestselling,
  } = req.body;

  console.log(id, book_name, author_name, discount);

  if (!book_name || !author_name || !price) {
    return res.status(403).json({ message: "Missing required fields" });
  }

  try {
    const updateRecord = await db.query(
      `UPDATE books 
       SET book_name = $1, 
           author_name = $2, 
           rank = $3, 
           type = $4, 
           category = $5, 
           price = $6, 
           discount = $7,  -- new column
           description = $8, 
           bestselling = $9 
       WHERE id = $10 
       RETURNING *;`,
      [
        book_name,
        author_name,
        rank,
        type,
        category,
        price,
        discount, // save discount
        description,
        bestselling,
        id,
      ]
    );

    if (updateRecord.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.status(200).json(updateRecord.rows[0]);
  } catch (error) {
    console.error("Error updating book:", error);
    res
      .status(500)
      .json({ message: "Server error occurred while updating the book" });
  }
});
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

app.post("/api/books", upload.single("image"), async (req, res) => {
  const { bookName, author, category, price, description } = req.body;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  console.log("Received data:", {
    bookName,
    author,
    category,
    imagePath,
    price,
    description,
  });

  if (!bookName || !author || !imagePath || !price || !description) {
    return res
      .status(400)
      .json({ message: "Book name, author, and image are required." });
  }

  try {
    const queryText =
      "INSERT INTO books (book_name, author_name, category, image_path , price , description) VALUES ($1, $2, $3, $4 ,$5 ,$6) RETURNING *;";
    const values = [bookName, author, category, imagePath, price, description];

    const result = await db.query(queryText, values);
    const newBook = result.rows[0];

    res.status(201).json({
      message: "Book added successfully!",
      book: newBook,
    });
  } catch (dbError) {
    console.error("Failed to add book to database:", dbError);
    res.status(500).json({
      message: "Failed to add book to database.",
      error: dbError.message,
    });
  }
});

app.get("/admin/users", isAuthenticated, async (req, res) => {
  const searchQuery = req.query.q;
  console.log(searchQuery);
  if (!searchQuery || searchQuery.trim() === "") {
    try {
      const userDetails = await db.query(
        "SELECT * FROM users ORDER BY id ASC "
      );
      return res.status(200).json(userDetails.rows);
    } catch (error) {
      return res
        .status(500)
        .json({ message: "Error fetching all users.", error: error.message });
    }
  }

  try {
    const userDetails = await db.query(
      "SELECT * FROM users WHERE username ILIKE $1 OR email ILIKE $1 or phone_number ILIKE $1     ",
      [`%${searchQuery}%`]
    );
    if (userDetails.rows.length === 0) {
      return res.status(404).json({ message: "No users found." });
    }
    res.status(200).json(userDetails.rows);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching users.", error: error.message });
  }
});

app.put("/admin/users/toggle-block/:id", isAuthenticated, async (req, res) => {
  const userId = req.params.id;
  const { is_blocked } = req.body;
  try {
    const result = await db.query(
      `update users set is_blocked=$1 where id=$2 returning *`,
      [is_blocked, userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating user status.", error: error.message });
  }
});

app.put("/admin/order/updatestatus/:id", isAuthenticated, async (req, res) => {
  const orderId = req.params.id;
  const newStatusValue = req.body.newStatus;

  console.log(
    `Attempting to update Order ID: ${orderId} to Status: ${newStatusValue}`
  );

  if (!newStatusValue) {
    return res
      .status(400)
      .json({ message: "Missing 'newStatus' field in request body." });
  }

  try {
    const updatestatus = await db.query(
      "UPDATE orders SET status=$1 WHERE id=$2 RETURNING id, status;",
      [newStatusValue, orderId]
    );

    if (updatestatus.rows.length === 0) {
      return res
        .status(404)
        .json({ message: `Order with ID ${orderId} not found.` });
    }

    const updatedOrder = updatestatus.rows[0];
    console.log("Order status successfully updated:", updatedOrder);

    res.status(200).json({
      message: "Order status updated successfully",
      status: updatedOrder,
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({
      message: "Internal server error: Could not update order status.",
      error: error.message,
    });
  }
});

// all order
app.get("/admin/orders", isAuthenticated, async (req, res) => {
  console.log("admin/orders - fetch user data");
  try {
    const orderList = await db.query("SELECT * FROM orders ORDER BY id asc");
    if (orderList.rowCount === 0) {
      res.status(404).json({ message: "No Order Found!" });
    }
    res.status(200).json(orderList.rows);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching Orders.", error: error.message });
    console.log(error);
  }
});

app.put("/admin/stock/:id", isAuthenticated, async (req, res) => {
  const bookId = req.params.id;
  const { stock: newStock } = req.body;
  console.log("id = " + bookId + " new Stock = " + newStock);
  if (newStock === null || newStock === undefined) {
    return res.status(403).json({ message: "New stock value is required" });
  }

  const stockAdjustment = Number(newStock);

  if (isNaN(stockAdjustment)) {
    return res
      .status(400)
      .json({ message: "Stock adjustment must be a valid number." });
  }

  try {
    // --- 2. Check Current Stock ---
    const checkBook = await db.query("SELECT stock FROM books WHERE id=$1;", [
      bookId,
    ]);
    if (checkBook.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    const currentStock = checkBook.rows[0].stock; // --- 3. Non-Negative Stock Check (Core Requirement) ---

    // If stockAdjustment is negative (e.g., -10) and currentStock (e.g., 5) is less than its absolute value,
    // the result will be negative (e.g., 5 + (-10) = -5). This check prevents that.
    if (currentStock + stockAdjustment < 0) {
      return res.status(400).json({
        message: `Stock cannot be reduced below zero. Current stock is ${currentStock}. Cannot remove ${Math.abs(
          stockAdjustment
        )} units.`,
      });
    } // --- 4. Perform Update ---

    const updateQuery = `
      UPDATE books 
      SET 
        stock = stock + $1,
        status = CASE 
            WHEN (stock + $1) > 0 THEN 'available' 
            ELSE 'not available' 
          END
      WHERE id=$2 
      RETURNING *;
    `;

    const updateResult = await db.query(updateQuery, [
      stockAdjustment,
      bookId, // stockAdjustment is a positive or negative number
    ]);

    if (updateResult.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Book not found after update attempt" });
    } // --- 5. Success Response ---

    console.log(
      "updated Stock " +
        updateResult.rows[0].stock +
        " Status: " +
        updateResult.rows[0].status
    );

    res.status(200).json({
      message: "Stock and availability status updated successfully",
      book: updateResult.rows[0],
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating stock.", error: error.message });
    console.log(error);
  }
});

app.get("/checkAuthenticated", (req, res) => {
  if (req.isAuthenticated() && (req.user.role === "employee" || "supervisor")) {
    res.status(200).json({ message: "Admin Authenticated", user: req.user });
  } else {
    res.status(401).json({ message: "Admin not logged in" });
  }
});

app.post("/admin/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      console.error("Passport authentication error:", err);
      return next(err); // Pass the error to the next middleware.
    }

    if (!user) {
      console.log("Authentication failed: ", info.message); // Log the specific reason
      return res.status(401).json({ message: info.message }); // Return the error message to the client.
    }

    req.logIn(user, (loginErr) => {
      if (loginErr) {
        console.error("Login error:", loginErr);
        return next(loginErr); // Pass login errors to the next middleware.
      }
      console.log("Login successful for user:", user.username); // Log successful login
      return res.status(200).json({
        message: "Login successful",
        user: req.user,
      });
    });
  })(req, res, next); // Execute the passport authenticate middleware.
});

app.post("/admin/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ message: "Error during logout." });
    }
    res.clearCookie("connect.Admin_id");
    req.session.destroy(() => {
      res.status(200).json({ message: "Logged out successfully" });
    });
  });
});

app.post("/admin/createadmin", async (req, res) => {
  const { UserName, Email, Password, Role } = req.body;
  console.log(`Attempting to create user: ${UserName}, ${Email}`);

  try {
    const check = await db.query("SELECT * FROM admin WHERE email = $1;", [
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
            "INSERT INTO public.admin( username, email, password, role) VALUES ($1, $2, $3, $4);",
            [UserName, Email, hash, Role]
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

passport.use(
  new LocalStrategy(
    {
      usernameField: "Email", // Expects 'Email' from the request body
      passwordField: "Password", // Expects 'Password' from the request body
    },
    async (Email, Password, done) => {
      try {
        console.log(`Attempting to authenticate user with email: ${Email}`);
        const result = await db.query("SELECT * FROM admin WHERE email = $1;", [
          Email,
        ]);

        if (result.rows.length === 0) {
          console.log(
            `Authentication failed: Account not found for email: ${Email}`
          );
          return done(null, false, { message: "Account not found." }); // No user found with this email
        }

        const admin = result.rows[0];
        const match = await bcrypt.compare(Password, admin.password); // Compare provided password with hashed password

        if (!match) {
          console.log(
            `Authentication failed: Incorrect password for email: ${Email}`
          );
          return done(null, false, { message: "Incorrect password." }); // Passwords don't match
        }

        console.log(`Authentication successful for email: ${Email}`);
        // Pass the entire admin object to done, which will be serialized
        return done(null, admin);
      } catch (error) {
        console.error("Passport LocalStrategy error:", error);
        return done(error); // Pass the error to Passport
      }
    }
  )
);

passport.serializeUser((admin, done) => {
  done(null, admin.admin_id);
  // console.log(admin);
});

passport.deserializeUser(async (admin_id, done) => {
  // Renamed 'id' to 'admin_id' for clarity
  try {
    const result = await db.query("SELECT * FROM admin WHERE admin_id = $1;", [
      admin_id,
    ]); // Query by admin_id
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
