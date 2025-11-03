const Customer = require("../model/customer");

// ✅ Get all customers
exports.getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().sort({ createdAt: -1 });
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: "Error fetching customers", error: error.message });
    }
};

// ✅ Get a single customer by ID
exports.getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ message: "Customer not found" });
        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({ message: "Error fetching customer", error: error.message });
    }
};

// ✅ Create a new customer
exports.createCustomer = async (req, res) => {
  try {
    const { name, email, phone, address, tableNo } = req.body;

    // Basic validation
    if (!name || tableNo === undefined) {
      return res
        .status(400)
        .json({ message: "Name and Table Number are required" });
    }

    // Optional: check for duplicate email only if provided
    if (email) {
      const existing = await Customer.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: "Email already exists" });
      }
    }

    const newCustomer = new Customer({
      name,
      email,
      phone,
      address,
      tableNo,
    });

    const savedCustomer = await newCustomer.save();
    res.status(201).json({
      message: "Customer added successfully",
      data: savedCustomer,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating customer", error: error.message });
  }
};


// ✅ Update a customer by ID
exports.updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedCustomer = await Customer.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true
        });

        if (!updatedCustomer) return res.status(404).json({ message: "Customer not found" });
        res.status(200).json(updatedCustomer);
    } catch (error) {
        res.status(500).json({ message: "Error updating customer", error: error.message });
    }
};

// ✅ Delete a customer by ID
exports.deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedCustomer = await Customer.findByIdAndDelete(id);
        if (!deletedCustomer) return res.status(404).json({ message: "Customer not found" });
        res.status(200).json({ message: "Customer deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting customer", error: error.message });
    }
};
