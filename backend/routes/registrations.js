const express = require("express");
const Registration = require("../models/Registration");
const Event = require("../models/Event");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// @route  POST /api/registrations/:eventId
// @desc   Student registers for an event
router.post("/:eventId", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found." });

    if (event.seatsAvailable <= 0) {
      return res.status(400).json({ message: "No seats available for this event." });
    }

    const alreadyRegistered = await Registration.findOne({
      student: req.user.id,
      event: req.params.eventId,
    });
    if (alreadyRegistered) {
      return res.status(400).json({ message: "You have already registered for this event." });
    }

    const registration = await Registration.create({
      student: req.user.id,
      event: req.params.eventId,
    });

    event.seatsAvailable -= 1;
    await event.save();

    res.status(201).json({ message: "Registered successfully!", registration });
  } catch (err) {
    res.status(500).json({ message: "Failed to register for event.", error: err.message });
  }
});

// @route  GET /api/registrations/my
// @desc   Student views their own registered events
router.get("/my", protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.user.id })
      .populate("event")
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch your registrations.", error: err.message });
  }
});

// @route  GET /api/registrations/event/:eventId
// @desc   Admin views everyone registered for a specific event
router.get("/event/:eventId", protect, adminOnly, async (req, res) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId })
      .populate("student", "name email department")
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch registrations.", error: err.message });
  }
});

// @route  DELETE /api/registrations/:id
// @desc   Student cancels their own registration
router.delete("/:id", protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ message: "Registration not found." });

    if (registration.student.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only cancel your own registration." });
    }

    await Event.findByIdAndUpdate(registration.event, { $inc: { seatsAvailable: 1 } });
    await registration.deleteOne();

    res.json({ message: "Registration cancelled." });
  } catch (err) {
    res.status(500).json({ message: "Failed to cancel registration.", error: err.message });
  }
});

module.exports = router;
