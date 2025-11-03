const Table = require('../model/tables');

// Create a new table
exports.createTable = async (req, res) => {
  try {
    const { number, capacity } = req.body;
   

    const table = new Table({ number, capacity });
    await table.save();

    res.status(201).json(table);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
