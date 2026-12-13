require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const eventRoutes = require("./routes/event.routes");
const bookingRoutes = require("./routes/booking.routes");

const app = express();

app.use(cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Event Ticket Booking API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);

// Booking routes are available under both paths.
app.use("/api/events", bookingRoutes);
app.use("/api/bookings", bookingRoutes);

module.exports = app;

