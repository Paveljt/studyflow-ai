const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    courseName: String,
    professor: String,
    credits: Number,
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);