const prisma = require("../config/prisma");

// Book Tickets
const bookTickets = async (req, res) => {
    try {
        const eventId = Number(req.params.id);
        const tickets = Number(req.body.tickets);
        const userId = req.user.id;

        if (!Number.isInteger(tickets) || tickets < 1) {
            return res.status(400).json({
                message: "Tickets must be at least 1"
            });
        }

        const result = await prisma.$transaction(async (tx) => {
            const event = await tx.event.findUnique({
                where: { id: eventId }
            });

            if (!event) {
                throw new Error("EVENT_NOT_FOUND");
            }

            if (event.eventDate <= new Date()) {
                throw new Error("EVENT_ALREADY_STARTED");
            }

            const updated = await tx.event.updateMany({
                where: {
                    id: eventId,
                    availableSeats: { gte: tickets }
                },
                data: {
                    availableSeats: { decrement: tickets }
                }
            });

            if (updated.count === 0) {
                throw new Error("NOT_ENOUGH_SEATS");
            }

            const totalPrice = Number(event.ticketPrice) * tickets;

            return tx.booking.create({
                data: {
                    userId,
                    eventId,
                    tickets,
                    totalPrice
                }
            });
        });

        return res.status(201).json({
            message: "Tickets booked successfully",
            booking: result
        });

    } catch (error) {
        if (error.message === "EVENT_NOT_FOUND") {
            return res.status(404).json({ message: "Event not found" });
        }

        if (error.message === "EVENT_ALREADY_STARTED") {
            return res.status(400).json({ message: "Cannot book a past event" });
        }

        if (error.message === "NOT_ENOUGH_SEATS") {
            return res.status(400).json({ message: "Not enough seats available" });
        }

        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};

// Get My Bookings
const getMyBookings = async (req, res) => {
    try {
        const bookings = await prisma.booking.findMany({
            where: { userId: req.user.id },
            include: { event: true },
            orderBy: { bookingDate: "desc" }
        });

        return res.status(200).json(bookings);

    } catch (error) {
        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};

// Cancel Booking
const cancelBooking = async (req, res) => {
    try {
        const bookingId = Number(req.params.id);
        const userId = req.user.id;

        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { event: true }
        });

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        if (booking.userId !== userId) {
            return res.status(403).json({
                message: "You cannot cancel someone else's booking"
            });
        }

        if (booking.status === "CANCELLED") {
            return res.status(400).json({
                message: "Booking already cancelled"
            });
        }

        if (booking.event.eventDate <= new Date()) {
            return res.status(400).json({
                message: "Cannot cancel after event has started"
            });
        }

        await prisma.$transaction(async (tx) => {
            const updated = await tx.booking.updateMany({
                where: {
                    id: bookingId,
                    userId,
                    status: "CONFIRMED"
                },
                data: {
                    status: "CANCELLED"
                }
            });

            if (updated.count === 0) {
                throw new Error("BOOKING_ALREADY_CHANGED");
            }

            await tx.event.update({
                where: { id: booking.eventId },
                data: {
                    availableSeats: {
                        increment: booking.tickets
                    }
                }
            });
        });

        return res.status(200).json({
            message: "Booking cancelled successfully"
        });

    } catch (error) {
        if (error.message === "BOOKING_ALREADY_CHANGED") {
            return res.status(400).json({
                message: "Booking already cancelled"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};

module.exports = {
    bookTickets,
    getMyBookings,
    cancelBooking
};