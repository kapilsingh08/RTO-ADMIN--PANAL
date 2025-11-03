require("dotenv").config();
const jwt = require("jsonwebtoken");
const Admin=require("../model/admin.js")

const User = require("../model/user");

/**
 * Generate JWT token for signing in
 */
const signInToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      name: user.name,
      email: user.email,
      address: user.address || "",
      phone: user.phone || "",
      image: user.image || "",
      userType: user.userType,
      tokenVersion: user.tokenVersion,
    },
    process.env.JWT_SECRET,
    { expiresIn: "60d" }
  );
};

/**
 * Generate a short-lived token for email verification
 */
const tokenForVerify = (user) => {
  return jwt.sign(
    user,
    process.env.JWT_SECRET_FOR_VERIFY,
    { expiresIn: "15m" }
  );
};

/**
 * Middleware to check if the user is authenticated
 */
const isAuth = async (req, res, next) => {
  const { authorization } = req.headers;
  if (!authorization) {
    return res.status(401).json({ status: false, message: 'Authorization header missing' });
  }
  try {
    const token = authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.userType === 'Admin') {
      req.user = decoded;
      return next();
    }
    let user;
    if (decoded.userType === 'Vendor') {
      user = await Vendor.findById(decoded._id);
    } else {
      user = await User.findById(decoded._id);
    }

    // if (user && user.status === 'Inactive') {
    //   return res.status(401).json({ status: false, message: 'User account is inactive' });
    // }
    
    if (user && user.tokenVersion === decoded.tokenVersion) {
      req.user = decoded;
      return next();
    } else {
      return res.status(401).json({ status: false, message: 'Invalid token' });
    }
  } catch (err) {
    return res.status(401).json({ status: false, message: 'Please login again', error: err.message });
  }
};

/**
 * Middleware to check if the user is an admin
 */
const isAdmin = async (req, res, next) => {
  try {
    console.log("🔍 Checking Admin Authentication...");
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("🚨 Missing or incorrect Authorization header!");
      return res.status(401).json({ status: false, message: "Authorization header missing or invalid" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      console.log("🚨 Token missing!");
      return res.status(401).json({ status: false, message: "Token not found" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Decoded Admin Token:", decoded);

    const admin = await Admin.findById(decoded._id);
    if (!admin) {
      console.log("🚨 Admin user not found in database!");
      return res.status(403).json({ status: false, message: "User is not an admin" });
    }

    req.user = admin;
    console.log("✅ Admin authenticated successfully!");
    next();
  } catch (err) {
    console.error("🚨 Admin Authentication Error:", err.message);
    return res.status(401).json({ status: false, message: "Invalid or expired token", error: err.message });
  }
};


const bcrypt = require('bcrypt');

async function createHashedPassword() {
  const plainPassword = '123456';
  const saltRounds = 10;

  try {
    const hash = await bcrypt.hash(plainPassword, saltRounds);
    console.log('✅ Hashed Password:', hash);
  } catch (error) {
    console.error('❌ Error hashing password:', error);
  }
}

createHashedPassword();

module.exports = {
  signInToken,
  tokenForVerify,
  isAuth,
  isAdmin,
  bcrypt
};
