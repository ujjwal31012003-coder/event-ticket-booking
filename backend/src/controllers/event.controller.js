const prisma = require("../config/prisma");

// CREATE EVENT
const createEvent = async (req, res) => {
    try {
        const {
            eventCode,
            name,
            venue,
            category,
            eventDate,
            ticketPrice,
            availableSeats
        } = req.body;

        if (
            !eventCode || !name || !venue || !category ||
            !eventDate || ticketPrice === undefined ||
            availableSeats === undefined
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (
            isNaN(new Date(eventDate).getTime()) ||
            !Number.isFinite(Number(ticketPrice)) ||
            Number(ticketPrice) < 0 ||
            !Number.isInteger(Number(availableSeats)) ||
            Number(availableSeats) < 0
        ) {
            return res.status(400).json({
                message: "Invalid event details"
            });
        }

        if (new Date(eventDate) <= new Date()) {
            return res.status(400).json({
                message: "Event date must be in the future"
            });
        }

        const event = await prisma.event.create({
            data: {
                eventCode,
                name,
                venue,
                category,
                eventDate: new Date(eventDate),
                ticketPrice: Number(ticketPrice),
                availableSeats: Number(availableSeats)
            }
        });

        return res.status(201).json({
            message: "Event created successfully",
            event
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Event code already exists"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// GET UPCOMING EVENTS
const getEvents = async (req, res) => {
    try {
        const events = await prisma.event.findMany({
            where: {
                eventDate: {
                    gt: new Date()
                }
            },
            orderBy: {
                eventDate: "asc"
            }
        });

        return res.status(200).json(events);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// SEARCH EVENTS
const searchEvents = async (req, res) => {
    try {
        const {
            name,
            venue,
            category,
            startDate,
            endDate,
            minPrice,
            maxPrice
        } = req.query;

        const where = {
            eventDate: {
                gt: new Date()
            }
        };

        if (name) {
            where.name = {
                contains: name,
                mode: "insensitive"
            };
        }

        if (venue) {
            where.venue = {
                contains: venue,
                mode: "insensitive"
            };
        }

        if (category) {
            where.category = {
                equals: category,
                mode: "insensitive"
            };
        }

        if (startDate || endDate) {
            where.eventDate = {
                gt: new Date(),
                ...(startDate && {
                    gte: new Date(startDate)
                }),
                ...(endDate && {
                    lte: new Date(endDate)
                })
            };
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            where.ticketPrice = {};

            if (minPrice !== undefined) {
                where.ticketPrice.gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                where.ticketPrice.lte = Number(maxPrice);
            }
        }

        const events = await prisma.event.findMany({
            where,
            orderBy: {
                eventDate: "asc"
            }
        });

        return res.status(200).json(events);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// ADD SEATS (ADMIN)
const addSeats = async (req, res) => {
    try {
        const eventId = Number(req.params.id);
        const seats = Number(req.body.seats);

        if (!Number.isInteger(eventId) || eventId < 1) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        if (!Number.isInteger(seats) || seats < 1) {
            return res.status(400).json({
                message: "Seats must be a positive whole number"
            });
        }

        const event = await prisma.event.update({
            where: {
                id: eventId
            },
            data: {
                availableSeats: {
                    increment: seats
                }
            }
        });

        return res.status(200).json({
            message: "Seats added successfully",
            event
        });

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// UPDATE EVENT (ADMIN)
const updateEvent = async (req, res) => {
    try {
        const eventId = Number(req.params.id);

        if (!Number.isInteger(eventId) || eventId < 1) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const {
            name,
            venue,
            category,
            eventDate,
            ticketPrice,
            availableSeats
        } = req.body;

        const data = {};

        if (name !== undefined) data.name = name;
        if (venue !== undefined) data.venue = venue;
        if (category !== undefined) data.category = category;

        if (eventDate !== undefined) {
            if (isNaN(new Date(eventDate).getTime())) {
                return res.status(400).json({
                    message: "Invalid event date"
                });
            }

            data.eventDate = new Date(eventDate);
        }

        if (ticketPrice !== undefined) {
            if (!Number.isFinite(Number(ticketPrice)) ||
                Number(ticketPrice) < 0) {
                return res.status(400).json({
                    message: "Invalid ticket price"
                });
            }

            data.ticketPrice = Number(ticketPrice);
        }

        if (availableSeats !== undefined) {
            if (!Number.isInteger(Number(availableSeats)) ||
                Number(availableSeats) < 0) {
                return res.status(400).json({
                    message: "Invalid available seats"
                });
            }

            data.availableSeats = Number(availableSeats);
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                message: "Provide at least one field to update"
            });
        }

        const event = await prisma.event.update({
            where: {
                id: eventId
            },
            data
        });

        return res.status(200).json({
            message: "Event updated successfully",
            event
        });

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// DELETE EVENT (ADMIN)
const deleteEvent = async (req, res) => {
    try {
        const eventId = Number(req.params.id);

        if (!Number.isInteger(eventId) || eventId < 1) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await prisma.event.findUnique({
            where: {
                id: eventId
            }
        });

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        const bookingCount = await prisma.booking.count({
            where: {
                eventId
            }
        });

        if (bookingCount > 0) {
            return res.status(400).json({
                message: "Cannot delete an event that has bookings"
            });
        }

        await prisma.event.delete({
            where: {
                id: eventId
            }
        });

        return res.status(200).json({
            message: "Event deleted successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


module.exports = {
    createEvent,
    getEvents,
    searchEvents,
    addSeats,
    updateEvent,
    deleteEvent
};