const express = require("express");
const Event = require("../models/Event");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// @route  GET /api/events
// @desc   Get all events (public - both students and admin can view)
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events.", error: err.message });
  }
});

// @route  GET /api/events/:id
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch event.", error: err.message });
  }
});

// @route  POST /api/events
// @desc   Create a new event (admin only)
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, category, date, time, venue, seatsAvailable } = req.body;

    if (!title || !description || !date || !venue) {
      return res.status(400).json({ message: "Title, description, date and venue are required." });
    }

    const event = await Event.create({
      title,
      description,
      category,
      date,
      time,
      venue,
      seatsAvailable,
      createdBy: req.user.id,
    });

    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to create event.", error: err.message });
  }
});

// @route  PUT /api/events/:id
// @desc   Update an event (admin only)
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to update event.", error: err.message });
  }
});

// @route  DELETE /api/events/:id
// @desc   Delete an event (admin only)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json({ message: "Event deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete event.", error: err.message });
  }
});

module.exports = router;
