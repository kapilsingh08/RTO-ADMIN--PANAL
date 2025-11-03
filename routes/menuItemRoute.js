const express = require('express');
const router = express.Router();
const menuController = require('../controller/menuItemController');

router.get('/', menuController.getAllMenuItems);
router.get('/restaurant/:restaurantId', menuController.getMenuByRestaurant);
router.get('/availability', menuController.getMenuItemsByAvailability);   // <-- move up
router.get('/:id', menuController.getMenuItemById);
router.post('/', menuController.createMenuItem);
router.put('/:id', menuController.updateMenuItem);
router.delete('/:id', menuController.deleteMenuItem);

module.exports = router;
