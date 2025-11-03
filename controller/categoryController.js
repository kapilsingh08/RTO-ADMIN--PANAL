const Category = require("../model/category");

// ✅ Create a new category
exports.createCategory = async (req, res) => {
    try {
        const { name } = req.body;
      


        if (!name) return res.status(400).json({ message: "Name is required" });

        const existing = await Category.findOne({ name });
        if (existing)
            return res.status(400).json({ message: "Category already exists" });

        const category = await Category.create({ name });
        res.status(201).json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Get all categories
exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });
        res.json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Get single category by ID
exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category)
            return res.status(404).json({ message: "Category not found" });
        res.json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Update category
exports.updateCategory = async (req, res) => {
    try {
        const { name, status } = req.body;
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { name, status },
            { new: true }
        );
        if (!category)
            return res.status(404).json({ message: "Category not found" });
        res.json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Delete category
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category)
            return res.status(404).json({ message: "Category not found" });
        res.json({ success: true, message: "Category deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
