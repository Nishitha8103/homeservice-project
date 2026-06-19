// require('dotenv').config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.js");

const app = express();   // ✅ You forgot this line!

// Proper CORS configuration
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(express.json());

// Connect to database
connectDB();

// Start server
app.listen(5000, () => console.log("Server running on port 5000"));
