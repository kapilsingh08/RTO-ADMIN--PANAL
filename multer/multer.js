const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "Uploads/"); // Ensure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ✅ Export all in one object
module.exports = {
  singleFileUpload: upload.single("image"),
  singleVideo: upload.single("video"),
  uploadHandler: (req, res, next) => {
    let uploadFields = [
      { name: "image", maxCount: 1 },
      { name: "video", maxCount: 1 },
      { name: "images", maxCount: 20 },
      { name: "beforeImage", maxCount: 1 },
      { name: "afterImage", maxCount: 1 },
      { name: "logo", maxCount: 1 },
      { name: "idImage", maxCount: 1 },
      { name: "document", maxCount: 1 },
    ];
    upload.fields(uploadFields)(req, res, next);
  },
};
