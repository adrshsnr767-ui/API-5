const mongoose = require("mongoose");

const dataBaseConnect = async () => {
  try {
    console.log("DATABASE_URL exists:", !!process.env.DATABASE_URL);
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:");
    console.error(error);
  }
};

module.exports = dataBaseConnect;