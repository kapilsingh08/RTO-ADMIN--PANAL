
const mongoose = require("mongoose");


const userSchema = new mongoose.Schema(
  {
    mobileNo: {
      type: String,
      unique: true,
      required: [true, "Mobile number is required"],
      validate: {
        validator: function (v) {
          return /^[6-9]\d{9}$/.test(v); // Ensures exactly 10 digits & starts with 6-9
        },
        message: (props) => `${props.value} is not a valid Indian mobile number!`,
      },
    },

    name: { type: String  },
    email: { type: String },
    password: { type: String },
    dob: { type: Date },
    city: { type: String },
    registerDate: {
      type: Date,
      default: () => {
          const today = new Date()
          // today.setUTCHours(0, 0, 0, 0); // Removes time & timezone offset
          return today;
      }
  },
  status: {
    type: String,
    default: "Active",
    enum: ["Active", "Inactive"],
  },
    otp: { type: String },
    otpExpires: { type: Date },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);