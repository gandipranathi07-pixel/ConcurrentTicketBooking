require("dotenv").config();
const express = require("express");
const redisClient = require("./config/redis");
const bookingRoutes = require("./routes/booking");

const app = express();
const PORT = 3000;
const TOTAL_SEATS = 100;

// Middleware
app.use(express.json());

/* -----------------------------
   ROOT ROUTE (TEST IN BROWSER)
------------------------------*/
app.get("/", (req, res) => {
  res.send("Server is running");
});

/* -----------------------------
   DIRECT TEST ROUTE
------------------------------*/
app.post("/test-direct", (req, res) => {
  console.log("Direct route hit");
  res.json({
    success: true,
    message: "Direct route working"
  });
});

/* -----------------------------
   Initialize Default Seats
------------------------------*/
async function initializeSeats() {
  try {
    const seats = await redisClient.get("available_seats");

    if (!seats) {
      await redisClient.set("available_seats", TOTAL_SEATS);
      console.log("Seats initialized:", TOTAL_SEATS);
    } else {
      console.log("Seats already initialized:", seats);
    }
  } catch (error) {
    console.error("Error initializing seats:", error);
  }
}

/* -----------------------------
   API ROUTES
------------------------------*/
app.use("/api", bookingRoutes);

/* -----------------------------
   START SERVER
------------------------------*/
async function startServer() {
  try {
    await redisClient.connect();
    console.log("Redis Connected");

    await initializeSeats();

    app.listen(PORT, () => {
      console.log(`Booking system running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Failed to start server:", error);
  }
}

startServer();