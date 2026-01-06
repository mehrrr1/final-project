const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.get('/', userController.getAllUsers);
router.put('/:id/toggle-block', userController.toggleBlockUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;