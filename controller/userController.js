const User = require("../model/user.js");
const path = require("path");
const fs = require("fs");
const { json } = require("stream/consumers");
const bcrypt = require('bcryptjs');
const { log } = require("console");


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).send({ status: false, message: "Email and password are required" });
        }

        const userFind = await User.findOne({ email });

        if (!userFind) {
            return res.status(404).send({ status: false, message: "User not found" });
        }

        const isPasswordMatch = await bcrypt.compare(password, userFind.password);
        if (!isPasswordMatch) {
            return res.status(401).send({ status: false, message: "Invalid password" });
        }

        res.status(200).send({
            status: true,
            message: "You are logged in successfully",
            data: userFind
        });

    } catch (error) {
        console.log("error", error);
        res.status(500).send({ status: false, message: "Server error", error: error.message });
    }
};

exports.register = async (req, res) => {


    try {
        const { name, email, mobileNo, userType, city, pincode, password } = req.body;


        if (!name || !email || !mobileNo || !password) {
            return res.status(400).json({
                status: false,
                error: "Name, email, mobile number, and password are required",
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);


        const existUser = await User.findOne({ $or: [{ email }, { mobileNo }] });
        if (existUser) {
            return res.status(400).send({ Status: false, message: "User Is already register with us!" });
        };

        const newUser = new User({
            name,
            email,
            mobileNo,
            password: hashedPassword,
            userType,
            city,
            pincode,

        });
        await newUser.save();
        res.status(201).json({
            status: true,
            message: "User registered successfully",
            data: newUser, // Return full user details (excluding password if needed)
            // token,
        })

    } catch (error) {
        console.log('error', error);

    }



};

exports.userUpdate = async (req, res) => {


    const { id } = req.params;
    // console.log("req.params----------->",req.params);
    // return

    const { name, email, mobileNo, password, dob, city, registerDate, status } = req.body;
    try {
        let user = await User.findById(id);

        if (!user) {
            return res.status(404).send({ status: false, message: "User Not Found" })

        };
        const updatedFields = {};
        if (name) updatedFields.name = name;
        if (email) updatedFields.email = email;
        if (mobileNo) updatedFields.mobileNo = mobileNo;
        if (dob) updatedFields.dob = dob;
        if (city) updatedFields.city = city;
        if (registerDate) updatedFields.registerDate = registerDate;
        if (status) updatedFields.status = status;

        if (password) {
            const salt = await bcrypt.genSalt(10);
            updatedFields.password = await bcrypt.hash(password, salt);
        }

        const updatedUser = await User.findByIdAndUpdate(id, updatedFields, { new: true });

        res.status(200).json({
            status: true,
            message: "User updated successfully",
            data: updatedUser,
        });


    } catch (error) {
        console.log("error", error);

    }


};


exports.deleteUser = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).send({ status: false, message: "User Not Found!" });
        }

        const userDelete = await User.deleteOne({ _id: id });

        if (userDelete.deletedCount === 1) {
            return res.status(200).send({
                status: true,
                message: "User deleted successfully",
                data: { userId: id }
            });
        } else {
            return res.status(500).send({
                status: false,
                message: "User deletion failed"
            });
        }
    } catch (error) {
        console.error("Delete User Error:", error);
        return res.status(500).send({
            status: false,
            message: "Internal Server Error"
        });
    }
};


exports.allUser = async (req, res) => {

    try {

        const getUser = await User.find().sort({ created: -1 });
        // console.log("getuser------",getUser);
        if (getUser) {
            return res.status(200).send({ status: true, message: "All User get Succrssfully!", data: getUser })

        }
    } catch (error) {
        console.log("error", error);

    };






};
