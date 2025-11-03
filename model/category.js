const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
    },
    status: {
      type: Boolean,
      default: true, // active/inactive
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
