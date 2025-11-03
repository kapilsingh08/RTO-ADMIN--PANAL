const { signInToken } = require("../utils/auth");
const Admin = require("../model/admin.js");
const bcrypt = require('bcryptjs');
const User = require("../model/user");
const path = require("path");
const fs = require("fs");
const { log } = require("console");


exports.register = async (req, res) => {

    try {
        const { name, email, mobileNo, address, city, pincode, password } = req.body;


        if (!name || !email || !mobileNo || !address || !city || !pincode || !password) {
            return res.status(404).send({ status: false, message: "All Field are requird" });
        };
        const hashedPassword = await bcrypt.hash(password, 10);

        const checked = await Admin.findOne({ $or: [{ email }, { mobileNo }], })
        if (checked) {
            return res.status(404).send({ status: false, message: 'Admin is Alerady Register With Us!' })
        }

        const newAdmin = new Admin({
            name,
            email,
            mobileNo,
            address,
            city,
            pincode,
            password: hashedPassword,

        })

        await newAdmin.save();

        const token = signInToken(newAdmin);

        res.status(200).send({ status: true, message: "Admin is register with us!", token })

    } catch (error) {
        console.log("err", error);

    };

};

exports.login = async (req, res) => {

    try {
        const { mobileOrEmail, password } = req.body;
        const user = await Admin.findOne({ $or: [{ mobileNo: mobileOrEmail }, { email: mobileOrEmail }] }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ status: false, error: 'Invalid credentials' });
        }

        const token = signInToken(user);
        res.status(200).json({ status: true, message: 'Login successful', token, data: user });
    } catch (err) {
        res.status(500).json({ status: false, err: err.message || "Internal Server Error", })
    }
    



};


exports.createAdmin = async (req, res) => {
    try {
        const {
            name,
            email,
            mobileNo,
            userType,
            state,
            city,
            role,
            pincode,
            password,
        } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        // Check if admin already exists
        const existingAdmin = await Admin.findOne({
            $or: [{ email }, { mobileNo }],
        });
        if (existingAdmin) {
            return res
                .status(400)
                .json({ status: false, error: "Admin already exists" });
        }

        const newUser = new Admin({
            name,
            email,
            mobileNo,
            userType,
            state,
            city,
            role,
            pincode,
            password: hashedPassword,
        });
        await newUser.save();

        res.status(201).json({ status: true, data: newUser });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message || "Internal Server Error", })
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmPassword } = req.body;
      
        
        if (!oldPassword || !newPassword || !confirmPassword)
            return res
                .status(400)
                .json({ error: "Please provide both old and new passwords" });

        const user = await Admin.findById(req.user._id).select("+password");
        
        if (!user || !(await bcrypt.compare(oldPassword, user.password))) {
            return res.status(400).json({ error: "Invalid old password" });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res
            .status(200)
            .json({ status: true, message: "Password changed successfully" });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message || "Internal Server Error", })
    }
};

exports.logOut = async (req, res) => {
    try {
        if (req.user) {
            let user;
            if (req.user.userType === "Admin") {
                user = await Admin.findById(req.user._id);

                if (user) {
                    user.tokenVersion += 1;
                    await user.save();
                    res.json({ status: true, message: "Logged out" });
                } else {
                    res.status(401).json({ status: false, message: "Invalid user" });
                }
            } else {
                user = await Admin.findById(req.user._id);

                if (user) {
                    user.tokenVersion += 1;
                    await user.save();
                    res.json({ status: true, message: "Logged out" });
                } else {
                    res.status(401).json({ status: false, message: "Invalid user" });
                }
            }
        } else {
            res.status(401).json({ status: false, message: "No token provided" });
        }
    } catch (error) {
        res.status(500).send();
    }
};



exports.getProfile = async (req, res) => {

    try {
        const admin = await Admin.findById(req.admin.id).select('-password'); // Exclude password field

        if (!admin) {
            return res.status(404).json({ success: false, message: "admin not found" });
        }

        res.status(200).json({ success: true, data: admin });
    } catch (err) {
        console.error("Error fetching profile:", err);
        res.status(500).json({ success: false, message: "Server Error" });
    }

};

exports.dashboardTotal = async (req, res) => {
    try {


        const totalUsers = await User.countDocuments();
        const totalProducts = await Product.countDocuments();
        const totalCategories = await Category.countDocuments();
        const totalSubcategories = await SubCategory.countDocuments();
        const totalBrands = await Brand.countDocuments();
        const activeBanners = await Banner.countDocuments({ status: "Active" });

        const totalOrders = await Order.countDocuments();




        const totalNotifications = await Notification.countDocuments();
        const totalBlogs = await Blog.countDocuments();



        const response = {
            totalUsers,
            totalProducts,
            totalCategories,
            totalSubcategories,
            totalBrands,
            activeBanners,
            totalOrders,

            totalNotifications,
            totalBlogs,
        };

        res.status(200).json({
            status: true,
            message: "Dashboard counts fetched successfully",
            data: response,
        });
    } catch (error) {
        console.error("Error fetching dashboard counts:", error);
        res.status(500).json({
            status: false,
            message: "Internal Server Error",
            error: error.message,
        });
    }
};

exports.adminProfile = async (req, res) => {
    try {
        const user = await Admin.findById(req.user._id);
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.status(200).json({ status: true, data: user });
    } catch (error) {
     console.log("error",error);
     
    }
};

exports.updateAdminByID = async (req, res) => {
    try {
        const user = await Admin.findByIdAndUpdate(req.user._id, req.body, { new: true });
     

        if (req.file) {
            const newImagePath = `Uploads/${req.file.filename}`;

            // Remove old image if it exists
            if (user.image) {
                const oldFilePath = path.join(__dirname, "../", user.image);
                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath); // Deletes the old image
                }
            }

            // Assign new image path
            user.image = newImagePath;
        }

        // Update other fields
        Object.assign(user, req.body);
        await user.save();

        if (!user) return res.status(404).json({ error: 'User not found' });

        res.status(200).json({ status: true, data: user });
    } catch (err) {
        res.status(400).json({ status: false, error: err.message });
    }
};

exports.updateAdmin = async (req, res) => {
    try {
        const { _id, name, email, mobileNo } = req.body;
        
        if (!_id) {
            return res.status(400).json({ status: false, message: "_id is required" });
        }

        const user = await Admin.findById(_id);
        if (!user) {
            return res.status(404).json({ status: false, message: "User Not Found" });
        }

        // Update the user with new values
        user.name = name;
        user.email = email;
        user.mobileNo = mobileNo;

        await user.save();

        res.status(200).json({ status: true, data: user });
    } catch (error) {
        res.status(400).json({ status: false, error: error.message });
    }
};
