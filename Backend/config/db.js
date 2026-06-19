// config/db.js

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect('mongodb+srv://ankitha:ankitha%40123@cluster.mfpfoq8.mongodb.net/homeservice?retryWrites=true&w=majority&appName=cluster1');
   
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("Database connection failed ❌");
    console.error(error.message);
    process.exit(1);
  }
};

module.exports = connectDB;