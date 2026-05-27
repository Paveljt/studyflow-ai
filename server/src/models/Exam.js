const mongoose = require("mongoose");

const examSchema = new mongoose.Schema(
  {
    course: String,
    examName: String,
    examDate: String,
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Exam", examSchema);