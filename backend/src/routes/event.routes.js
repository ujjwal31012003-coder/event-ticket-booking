const express = require("express");
const router = express.Router();

const {
    createEvent,
    getEvents,
    searchEvents,
    addSeats,
    updateEvent,
    deleteEvent
} = require("../controllers/event.controller");

const {
    authenticate,
    adminOnly
} = require("../middleware/auth.middleware");

// Admin routes
router.post("/", authenticate, adminOnly, createEvent);
router.put("/:id", authenticate, adminOnly, updateEvent);
router.delete("/:id", authenticate, adminOnly, deleteEvent);
router.post("/:id/add-seats", authenticate, adminOnly, addSeats);

// User routes
router.get("/search", authenticate, searchEvents);
router.get("/", authenticate, getEvents);

module.exports = router;