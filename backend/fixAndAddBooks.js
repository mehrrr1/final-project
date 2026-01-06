const mongoose = require('mongoose');
require('dotenv').config();

const fixAndAddBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Drop the entire books collection (removes all data and indexes)
    await mongoose.connection.db.dropCollection('books');
    console.log('🗑️ Dropped books collection');

    // Now import and add books with fresh schema
    const Book = require('./models/Book');
    
    const sampleBooks = [
      {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        publicationYear: 1960,
        genre: "Classic Fiction",
        isbn: "978-0061120084",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780061120084-M.jpg",
        available: true
      },
      {
        title: "1984",
        author: "George Orwell",
        publicationYear: 1949,
        genre: "Dystopian Fiction",
        isbn: "978-0451524935",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780451524935-M.jpg",
        available: true
      },
      {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        publicationYear: 1813,
        genre: "Romance",
        isbn: "978-0141439518",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg",
        available: true
      },
      {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        publicationYear: 1925,
        genre: "Classic Fiction",
        isbn: "978-0743273565",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780743273565-M.jpg",
        available: true
      },
      {
        title: "Harry Potter and the Sorcerer's Stone",
        author: "J.K. Rowling",
        publicationYear: 1997,
        genre: "Fantasy",
        isbn: "978-0439708180",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780439708180-M.jpg",
        available: true
      },
      {
        title: "The Hobbit",
        author: "J.R.R. Tolkien",
        publicationYear: 1937,
        genre: "Fantasy",
        isbn: "978-0547928227",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780547928227-M.jpg",
        available: true
      },
      {
        title: "The Catcher in the Rye",
        author: "J.D. Salinger",
        publicationYear: 1951,
        genre: "Classic Fiction",
        isbn: "978-0316769174",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780316769174-M.jpg",
        available: true
      },
      {
        title: "The Lord of the Rings",
        author: "J.R.R. Tolkien",
        publicationYear: 1954,
        genre: "Fantasy",
        isbn: "978-0544003415",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780544003415-M.jpg",
        available: true
      },
      {
        title: "Animal Farm",
        author: "George Orwell",
        publicationYear: 1945,
        genre: "Political Satire",
        isbn: "978-0451526342",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780451526342-M.jpg",
        available: true
      },
      {
        title: "The Da Vinci Code",
        author: "Dan Brown",
        publicationYear: 2003,
        genre: "Thriller",
        isbn: "978-0307474278",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780307474278-M.jpg",
        available: true
      },
      {
        title: "The Alchemist",
        author: "Paulo Coelho",
        publicationYear: 1988,
        genre: "Fiction",
        isbn: "978-0062315007",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780062315007-M.jpg",
        available: true
      },
      {
        title: "Gone Girl",
        author: "Gillian Flynn",
        publicationYear: 2012,
        genre: "Thriller",
        isbn: "978-0307588371",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780307588371-M.jpg",
        available: true
      },
      {
        title: "The Hunger Games",
        author: "Suzanne Collins",
        publicationYear: 2008,
        genre: "Science Fiction",
        isbn: "978-0439023481",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780439023481-M.jpg",
        available: true
      },
      {
        title: "Brave New World",
        author: "Aldous Huxley",
        publicationYear: 1932,
        genre: "Science Fiction",
        isbn: "978-0060850524",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780060850524-M.jpg",
        available: true
      },
      {
        title: "The Book Thief",
        author: "Markus Zusak",
        publicationYear: 2005,
        genre: "Historical Fiction",
        isbn: "978-0375842207",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780375842207-M.jpg",
        available: true
      },
      {
        title: "Fahrenheit 451",
        author: "Ray Bradbury",
        publicationYear: 1953,
        genre: "Science Fiction",
        isbn: "978-1451673319",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9781451673319-M.jpg",
        available: true
      },
      {
        title: "The Chronicles of Narnia",
        author: "C.S. Lewis",
        publicationYear: 1950,
        genre: "Fantasy",
        isbn: "978-0066238500",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780066238500-M.jpg",
        available: true
      },
      {
        title: "Life of Pi",
        author: "Yann Martel",
        publicationYear: 2001,
        genre: "Adventure",
        isbn: "978-0156027328",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780156027328-M.jpg",
        available: true
      },
      {
        title: "The Kite Runner",
        author: "Khaled Hosseini",
        publicationYear: 2003,
        genre: "Historical Fiction",
        isbn: "978-1594631931",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9781594631931-M.jpg",
        available: true
      },
      {
        title: "Jane Eyre",
        author: "Charlotte Brontë",
        publicationYear: 1847,
        genre: "Classic Fiction",
        isbn: "978-0141441146",
        coverUrl: "https://covers.openlibrary.org/b/isbn/9780141441146-M.jpg",
        available: true
      }
    ];

    await Book.insertMany(sampleBooks);
    console.log('✅ Added 20 sample books!');

    mongoose.connection.close();
    console.log('✅ Done!');
  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
  }
};

fixAndAddBooks();