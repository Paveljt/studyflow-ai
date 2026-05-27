const mongoose = require("mongoose");

const studySessionSchema = new mongoose.Schema(
  {
    date: String,
    minutes: {
      type: Number,
      default: 25,
    },
    sessions: {
      type: Number,
      default: 1,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudySession", studySessionSchema);