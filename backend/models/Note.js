const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Note title is required."],
      trim: true,
      minlength: [1, "Note title cannot be empty."],
      maxlength: [120, "Note title cannot exceed 120 characters."],
    },
    content: {
      type: String,
      required: [true, "Note content is required."],
      trim: true,
      minlength: [1, "Note content cannot be empty."],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

module.exports = mongoose.model("Note", noteSchema);
