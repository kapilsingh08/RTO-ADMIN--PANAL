const Order = require('../model/order');
const Table = require('../model/tables');

exports.createOrder = async (req, res) => {
  try {
    const { tableId, items } = req.body;


    // Validate inputs
    if (!tableId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'tableId and items are required' });
    }

    // Find table and check if assigned
    const table = await Table.findById(tableId);
    if (!table) return res.status(404).json({ message: 'Table not found' });
    if (table.assigned) return res.status(400).json({ message: 'Table already assigned' });

    // Create new order
    const order = new Order({
      table: table._id,
      items,
      status: 'pending'
    });

    await order.save();

    // Mark table assigned
    table.assigned = true;
    await table.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('table');

    if (!order) return res.status(404).json({ error: 'Order not found' });

    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'preparing', 'served', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) return res.status(404).json({ error: 'Order not found' });

    res.json({ message: 'Order status updated', order });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
};
