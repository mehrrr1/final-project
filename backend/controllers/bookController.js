// backend/controllers/bookController.js
const Book = require('../models/Book');
const Rental = require('../models/Rental');

// GET /api/books
exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    console.error('Error fetching books:', error);
    res.status(500).json({ message: error.message });
  }
};

// GET /api/books/:id
exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate(
      'comments.userId',
      'name'
    );
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    console.error('Error fetching book:', error);
    res.status(500).json({ message: error.message });
  }
};

// POST /api/books   (admin)
exports.addBook = async (req, res) => {
  try {
    const newBook = new Book(req.body);
    await newBook.save();
    res.json({ success: true, book: newBook });
  } catch (error) {
    console.error('Error adding book:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/books/:id
exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    res.json({ success: true, book });
  } catch (error) {
    console.error('Error updating book:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/books/:id
exports.deleteBook = async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Error deleting book:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/books/:id/like   (toggle like)
exports.likeBook = async (req, res) => {
  try {
    let userId;

    if (req.user && req.user._id) {
      userId = req.user._id;
    } else if (req.body && req.body.userId) {
      userId = req.body.userId;
    }

    console.log('Like Request Received. UserID:', userId);

    if (!userId) {
      return res
        .status(400)
        .json({ message: 'User ID is missing from request' });
    }

    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    if (!Array.isArray(book.likedBy)) {
      book.likedBy = [];
    }

    const index = book.likedBy.findIndex(
      (id) => id.toString() === userId.toString()
    );

    if (index === -1) {
      book.likedBy.push(userId); // like
    } else {
      book.likedBy.splice(index, 1); // unlike
    }

    await book.save();

    res.json({
      success: true,
      likedBy: book.likedBy
    });
  } catch (error) {
    console.error('Like Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// POST /api/books/:id/comment
exports.addComment = async (req, res) => {
  try {
    const { userId, userName, comment } = req.body;

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res
        .status(404)
        .json({ success: false, message: 'Book not found' });
    }

    book.comments.push({
      userId,
      userName,
      comment
    });

    await book.save();
    res.json({ success: true, comments: book.comments });
  } catch (error) {
    console.error('Comment Error:', error);
    res
      .status(500)
      .json({ success: false, message: error.message });
  }
};

// POST /api/books/rental/request
exports.createRentalRequest = async (req, res) => {
  try {
    const { bookId, userId, bookTitle, userName, userEmail } = req.body;

    const rental = new Rental({
      bookId,
      userId,
      bookTitle,
      userName,
      userEmail
    });

    await rental.save();
    res.json({ success: true, rental });
  } catch (error) {
    console.error('Create Rental Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/books/rental/requests
exports.getRentalRequests = async (req, res) => {
  try {
    const rentals = await Rental.find()
      .populate('bookId')
      .populate('userId')
      .sort({ requestDate: -1 });

    res.json(rentals);
  } catch (error) {
    console.error('Get Rentals Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/books/rental/:id
exports.updateRentalStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const rental = await Rental.findById(req.params.id);

    if (!rental) {
      return res
        .status(404)
        .json({ success: false, message: 'Rental not found' });
    }

    rental.status = status;

    if (status === 'approved') {
      rental.approvalDate = new Date();
      rental.dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

      await Book.findByIdAndUpdate(rental.bookId, {
        available: false,
        rentedBy: rental.userId
      });
    } else if (status === 'returned') {
      rental.returnDate = new Date();

      await Book.findByIdAndUpdate(rental.bookId, {
        available: true,
        rentedBy: null
      });
    }

    await rental.save();
    res.json({ success: true, rental });
  } catch (error) {
    console.error('Update Rental Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};