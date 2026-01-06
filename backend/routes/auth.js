const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/login', authController.login);
router.post('/signup', authController.signup);
router.get('/profile/:id', authController.getProfile);
router.put('/profile/:id', authController.updateProfile);

module.exports = router;