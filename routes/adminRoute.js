const express = require("express");
const router = express.Router();
const adminController = require("../controller/adminController")
const { isAdmin } = require("../utils/auth");
const multer = require("../multer/multer");
const Admin = require("../model/admin");


router.route("/register").post(adminController.register);
router.route("/login").post(adminController.login);
router.route('/profile').get(isAdmin, adminController.adminProfile);
router.route('/updateMe').post(adminController.updateAdminByID);
router.route("/change-password").patch(isAdmin, adminController.changePassword);
router.route("/logout").post(adminController.logOut);
router.route("/getAdmin").get( adminController.getProfile);
router.route("/update").put(adminController.updateAdmin);
router.route("/dashboard").get(adminController.dashboardTotal)

module.exports = router;