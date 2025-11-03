const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  number: { type: Number, required: true, unique: true },
  capacity: { type: Number, required: true },
  assigned: { type: Boolean, default: false }
});

module.exports = mongoose.model('Table', tableSchema);