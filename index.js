const express = require('express');
require("dotenv").config();
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path")
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('Hello World from Express!');
});
app.use(express.json());



app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use('/Uploads', express.static(path.join(__dirname, 'Uploads')));


const userRoute = require('./routes/userRoute');
const adminRoute = require('./routes/adminRoute')
const menuRoute = require("./routes/menuItemRoute");
const resustrantRoute = require("./routes/resturantRoute");
const orderRoutes = require('./routes/orderRoute');
const tableRoutes = require('./routes/tableRoute');
const invoiceRoute = require('./routes/invoiceRoute');
const customerRoutes = require("./routes/customerRoute");
const feedbackRoutes = require("./routes/feedbackRoute");
const reportRoutes = require("./routes/reportRoute");
const staffRoutes = require('./routes/staffRoute');
const shiftRoutes = require('./routes/shiftRoute');
const attendanceRoutes = require('./routes/attendanceRoutes');
const notificationRoutes = require('./routes/notificationRoute');
const categoryRoutes = require("./routes/categoryRoute");
// Route

app.use("/api/user", userRoute);
app.use('/api/admin', adminRoute);
app.use('/api/menu', menuRoute);
app.use('/api/restaurants', resustrantRoute);
app.use('/api/orders', orderRoutes);
app.use('/api/table', tableRoutes);
app.use('/api/invoice', invoiceRoute);
app.use("/api/customers", customerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use("/api/reports", reportRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use("/api/categories", categoryRoutes);





mongoose
    .connect(process.env.DATABASE_LOCAL_STRING)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error("MongoDB connection error:", err));

const server = app.listen(process.env.PORT, "0.0.0.0", () => {
    console.log(`App is running on port`, process.env.PORT);
});

process.on("unhandledRejection", (err) => {
    console.log(err.name, err.message);
    console.log("UNHANDLED REJECTION! SHUTTING DOWN...");
    server.close(() => {
        process.exit(1);
    });
});