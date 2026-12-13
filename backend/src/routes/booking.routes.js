const express = require("express");
const router = express.Router();

const {
    bookTickets,
    getMyBookings,
    cancelBooking
} = require("../controllers/booking.controller");

const { authenticate } = require("../middleware/auth.middleware");

// Book tickets
router.post("/:id/book", authenticate, bookTickets);

// Get logged-in user's bookings
router.get("/me", authenticate, getMyBookings);

// Cancel a booking
router.post("/:id/cancel", authenticate, cancelBooking);

module.exports = router;