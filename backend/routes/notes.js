const express = require("express");
const mongoose = require("mongoose");
const Note = require("../models/Note");

const router = express.Router();

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /api/notes - Fetch all notes (with optional ?q= search)
router.get("/", async (req, res, next) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const filter = q
      ? {
          $or: [
            { title: { $regex: q, $options: "i" } },
            { content: { $regex: q, $options: "i" } },
          ],
        }
      : {};

    const notes = await Note.find(filter).sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (err) {
    next(err);
  }
});

// GET /api/notes/:id - Fetch a single note by ID
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note ID format." });
    }

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.status(200).json(note);
  } catch (err) {
    next(err);
  }
});

// POST /api/notes - Create a new note
router.post("/", async (req, res, next) => {
  try {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const content =
      typeof req.body.content === "string" ? req.body.content.trim() : "";

    if (!title || !content) {
      return res.status(400).json({
        message: "Both title and content are required.",
      });
    }

    const note = await Note.create({ title, content });
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
});

// PUT /api/notes/:id - Update an existing note
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note ID format." });
    }

    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const content =
      typeof req.body.content === "string" ? req.body.content.trim() : "";

    if (!title || !content) {
      return res.status(400).json({
        message: "Both title and content are required.",
      });
    }

    const updatedNote = await Note.findByIdAndUpdate(
      id,
      { title, content },
      { new: true, runValidators: true }
    );

    if (!updatedNote) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.status(200).json(updatedNote);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/notes/:id - Delete a note
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid note ID format." });
    }

    const deletedNote = await Note.findByIdAndDelete(id);
    if (!deletedNote) {
      return res.status(404).json({ message: "Note not found." });
    }

    res.status(200).json({ message: "Note deleted successfully.", id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
