// backend/routes/books.js
const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');

// Public Routes
router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBook);

// Like & Comment
router.post('/:id/like', bookController.likeBook);
router.post('/:id/comment', bookController.addComment);

// Admin/Management Routes
router.post('/', bookController.addBook);
router.put('/:id', bookController.updateBook);
router.delete('/:id', bookController.deleteBook);

// Rental Routes
router.post('/rental/request', bookController.createRentalRequest);
router.get('/rental/requests', bookController.getRentalRequests);
router.put('/rental/:id', bookController.updateRentalStatus);

module.exports = router;