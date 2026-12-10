
const express = require("express");
const cors = require("cors");

// Import application routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const groupRoutes = require("./routes/groupRoutes");
const contributionRoutes = require("./routes/contributionRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const sellerRoutes = require("./routes/sellerRoutes");
const RefundRoutes = require("./routes/RefundRoutes");
const fulfillmentRoutes = require("./routes/fulfillmentRoutes");

// Import error-handling middleware
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

// Create an Express application
const app = express();

// MIDDLEWARE

// Allow requests from local and hosted frontends
app.use(
    cors({
        origin: [
            "http://localhost:5500",
            "http://127.0.0.1:5500",
            "https://bulkshare-six.vercel.app",
            "https://bulkshare-frontenddd.vercel.app"
        ],
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Parse incoming JSON requests
app.use(express.json());

// REGISTER API ROUTES

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to the BulkShare API",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/contributions", contributionRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/sellers", sellerRoutes);
app.use("/api/refunds", RefundRoutes);
app.use("/api/fulfillment", fulfillmentRoutes);

// HANDLE UNKNOWN ROUTES
app.use(notFoundMiddleware);

// HANDLE ERRORS
app.use(errorMiddleware);

module.exports = app;
