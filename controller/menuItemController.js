const MenuItem = require('../model/menuItem.js'); // ✅ Correct import
const path = require("path");
const fs = require("fs");
const bcrypt = require('bcryptjs');
const { log } = require("console");

exports.getAllMenuItems = async (req, res) => {
  try {
    const items = await MenuItem.find().populate('restaurantId', 'name');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMenuByRestaurant = async (req, res) => {
  try {
    const items = await MenuItem.find({ restaurantId: req.params.restaurantId });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMenuItemById = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createMenuItem = async (req, res) => {
  try {
    const newItem = new MenuItem(req.body);
    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateMenuItem = async (req, res) => {
  try {
    const updatedItem = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteMenuItem = async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


exports.getMenuItemsByAvailability = async (req, res) => {
  const { available } = req.query;

  

  try {
    // Convert query param to boolean
    const isAvailable = available === 'true';

    const items = await MenuItem.find({ available: isAvailable });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
