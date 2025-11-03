const Order = require("../model/order");
const { Parser } = require("json2csv");
const PDFDocument = require("pdfkit");

// ✅ DAILY SALES REPORT
exports.getDailySales = async (req, res) => {
    try {
        // Step 1: Read query date or default to today
        const { date } = req.query;
        const selectedDate = date ? new Date(date) : new Date();

        // Step 2: Define start and end of the day
        const start = new Date(selectedDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(selectedDate);
        end.setHours(23, 59, 59, 999);

        // Step 3: Fetch all non-cancelled orders created that day
        const orders = await Order.find({
            createdAt: { $gte: start, $lte: end },
            status: { $ne: "cancelled" },
        }).populate("table");

        // Step 4: Calculate total sales and total orders
        let totalSales = 0;
        const itemSummary = {};

        orders.forEach((order) => {
            order.items.forEach((item) => {
                const revenue = item.quantity * item.price;
                totalSales += revenue;

                if (!itemSummary[item.name]) {
                    itemSummary[item.name] = { quantity: 0, revenue: 0 };
                }
                itemSummary[item.name].quantity += item.quantity;
                itemSummary[item.name].revenue += revenue;
            });
        });

        // Step 5: Get top 5 selling items
        const topItems = Object.entries(itemSummary)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);

        // Step 6: Return final report
        res.status(200).json({
            date: start.toDateString(),
            totalOrders: orders.length,
            totalSales,
            topItems,
            orders,
        });
    } catch (error) {
        console.error("Error generating daily sales:", error);
        res.status(500).json({ message: "Error generating daily sales report" });
    }
};



exports.getTopItems = async (req, res) => {
    try {
        const { from, to, limit = 10 } = req.query; // optional date range

        // 1️⃣ Define date range filter
        let filter = {};
        if (from || to) {
            filter.createdAt = {};
            if (from) filter.createdAt.$gte = new Date(from);
            if (to) filter.createdAt.$lte = new Date(to);
        }

        // 2️⃣ Exclude cancelled orders
        filter.status = { $ne: "cancelled" };

        // 3️⃣ Aggregate top items
        const topItems = await Order.aggregate([
            { $match: filter },
            { $unwind: "$items" }, // Flatten items array
            {
                $group: {
                    _id: "$items.name",
                    totalQuantity: { $sum: "$items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } }
                }
            },
            { $sort: { totalQuantity: -1 } }, // Sort by quantity sold
            { $limit: parseInt(limit) } // Limit results
        ]);

        res.status(200).json(topItems);
    } catch (error) {
        console.error("Error fetching top items:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};



exports.exportOrders = async (req, res) => {
  try {
    const { from, to, type = "csv" } = req.query;

    // Build date filter
    let filter = {};
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    filter.status = { $ne: "cancelled" };

    // Fetch orders
    const orders = await Order.find(filter).populate("table");

    if (!orders.length) {
      return res.status(404).json({ message: "No orders found for this date range" });
    }

    if (type === "csv") {
      // Map orders into flat structure
      const data = orders.map((order) => ({
        table: order.table?.name || "N/A",
        totalAmount: order.items.reduce((sum, i) => sum + i.quantity * i.price, 0),
        status: order.status,
        paymentMethod: order.paymentMethod || "cash",
        createdAt: order.createdAt.toISOString().split("T")[0],
      }));

      const parser = new Parser();
      const csv = parser.parse(data);

      res.header("Content-Type", "text/csv");
      res.attachment("orders_report.csv");
      return res.send(csv);
    }

    res.status(400).json({ message: "Invalid export type" });
  } catch (err) {
    console.error("CSV Export Error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};