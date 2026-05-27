const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    title: String,
    course: String,
    dueDate: String,
    completed: {
      type: Boolean,
      default: false,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);