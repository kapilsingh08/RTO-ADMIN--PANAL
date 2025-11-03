const express = require("express");
const router=express.Router();
const userController=require("../controller/userController")


router.route("/login").post(userController.login);
router.route("/").post(userController.register);
router.route("/update-user/:id").put(userController.userUpdate);
router.route("/delete-user/:id").patch(userController.deleteUser)
router.route("/get-all-user").get(userController.allUser)

module.exports=router;
