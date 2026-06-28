import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '../../firebase';

export async function seedSampleData() {
  try {
    const batch = writeBatch(db);

    // 1. Seed Users
    const users = [
      { id: 'user_1', fullName: 'John Doe', email: 'john@example.com', status: 'active', createdAt: new Date() },
      { id: 'user_2', fullName: 'Jane Smith', email: 'jane@example.com', status: 'active', createdAt: new Date() },
      { id: 'user_3', fullName: 'Bob Johnson', email: 'bob@example.com', status: 'suspended', createdAt: new Date() },
      { id: 'user_4', fullName: 'Alice Williams', email: 'alice@example.com', status: 'active', createdAt: new Date() },
      { id: 'user_5', fullName: 'Hamza Ali', email: 'hamza@example.com', status: 'active', createdAt: new Date() }
    ];

    users.forEach(user => {
      const ref = doc(db, 'users', user.id);
      batch.set(ref, user);
    });

    // 2. Seed Sellers
    const sellers = [
      { 
        id: 'seller_1', 
        fullName: 'George Lucas', 
        shopName: 'Galactic Books', 
        email: 'george@galactic.com', 
        phone: '+92 300 1234567', 
        cnic: '42101-1234567-1', 
        address: 'Shop 12, Urdu Bazar, Karachi', 
        shopType: 'retailer', 
        status: 'active', 
        createdAt: new Date(),
        approvedAt: new Date()
      },
      { 
        id: 'seller_2', 
        fullName: 'Stephen King', 
        shopName: 'Castle Rock Bookstore', 
        email: 'stephen@castlerock.com', 
        phone: '+92 312 9876543', 
        cnic: '42101-9876543-2', 
        address: 'Main Boulevard, Gulberg, Lahore', 
        shopType: 'wholesaler', 
        status: 'active', 
        createdAt: new Date(),
        approvedAt: new Date()
      },
      { 
        id: 'seller_3', 
        fullName: 'J.K. Rowling', 
        shopName: 'Hogwarts Library Shop', 
        email: 'jk@hogwarts.com', 
        phone: '+92 333 4567890', 
        cnic: '42101-4567890-3', 
        address: 'F-6 Markaz, Islamabad', 
        shopType: 'individual', 
        status: 'suspended', 
        createdAt: new Date(),
        approvedAt: new Date()
      }
    ];

    sellers.forEach(seller => {
      const ref = doc(db, 'sellers', seller.id);
      batch.set(ref, seller);
    });

    // 3. Seed Books
    const books = [
      {
        id: 'book_1',
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        originalPrice: 2400,
        sellerPrice: 600,
        buyerPrice: 1200,
        condition: 'New',
        category: 'Fiction',
        ownerId: 'seller_1',
        ownerName: 'Galactic Books',
        status: 'available',
        createdAt: new Date(),
        imageUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?q=80&w=300&auto=format&fit=crop',
        description: 'Classic fantasy novel and prelude to Lord of the Rings.'
      },
      {
        id: 'book_2',
        title: 'Deep Work',
        author: 'Cal Newport',
        originalPrice: 1700,
        sellerPrice: 425,
        buyerPrice: 850,
        condition: 'Like New',
        category: 'Self-Help',
        ownerId: 'seller_1',
        ownerName: 'Galactic Books',
        status: 'available',
        createdAt: new Date(),
        imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=300&auto=format&fit=crop',
        description: 'Rules for focused success in a distracted world.'
      },
      {
        id: 'book_3',
        title: 'Introduction to Algorithms',
        author: 'Thomas H. Cormen',
        originalPrice: 5600,
        sellerPrice: 1400,
        buyerPrice: 2800,
        condition: 'Good',
        category: 'Academic',
        ownerId: 'seller_2',
        ownerName: 'Castle Rock Bookstore',
        status: 'available',
        createdAt: new Date(),
        imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=300&auto=format&fit=crop',
        description: 'Standard textbook for algorithm analysis and design.'
      },
      {
        id: 'book_4',
        title: 'Steve Jobs: The Biography',
        author: 'Walter Isaacson',
        originalPrice: 2900,
        sellerPrice: 725,
        buyerPrice: 1450,
        condition: 'Very Good',
        category: 'Biography',
        ownerId: 'seller_2',
        ownerName: 'Castle Rock Bookstore',
        status: 'available',
        createdAt: new Date(),
        imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300&auto=format&fit=crop',
        description: 'The exclusive biography of the Apple co-founder.'
      },
      {
        id: 'book_5',
        title: 'Harry Potter and the Goblet of Fire',
        author: 'J.K. Rowling',
        originalPrice: 1980,
        sellerPrice: 495,
        buyerPrice: 990,
        condition: 'Fair',
        category: 'Fiction',
        ownerId: 'seller_3',
        ownerName: 'Hogwarts Library Shop',
        buyerId: 'user_1',
        status: 'sold',
        createdAt: new Date(),
        imageUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=300&auto=format&fit=crop',
        description: 'Fourth year of Harry Potter at Hogwarts.'
      },
      {
        id: 'book_6',
        title: 'Clean Code',
        author: 'Robert C. Martin',
        originalPrice: 3600,
        sellerPrice: 900,
        buyerPrice: 1800,
        condition: 'New',
        category: 'Academic',
        ownerId: 'seller_1',
        ownerName: 'Galactic Books',
        status: 'available',
        createdAt: new Date(),
        imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=300&auto=format&fit=crop',
        description: 'A handbook of agile software craftsmanship.'
      }
    ];

    books.forEach(book => {
      const ref = doc(db, 'books', book.id);
      batch.set(ref, book);
    });

    // 4. Seed Seller Requests
    const requests = [
      {
        id: 'req_1',
        fullName: 'Tariq Mahmood',
        shopName: 'Saddar Book Palace',
        email: 'tariq@saddarbooks.com',
        phone: '03211234567',
        cnic: '37405-1234567-1',
        address: 'Saddar Bazaar, Rawalpindi',
        shopType: 'retailer',
        status: 'pending',
        createdAt: new Date()
      },
      {
        id: 'req_2',
        fullName: 'Ayesha Khan',
        shopName: 'Ayesha\'s Book Corner',
        email: 'ayesha@cornerbooks.com',
        phone: '03451234567',
        cnic: '37405-7654321-2',
        address: 'DHA Phase 5, Lahore',
        shopType: 'individual',
        status: 'pending',
        createdAt: new Date()
      },
      {
        id: 'req_3',
        fullName: 'Zainab Bibi',
        shopName: 'Zainab Novel House',
        email: 'zainab@novelhouse.com',
        phone: '03009876543',
        cnic: '37405-9876543-3',
        address: 'F-8 Markaz, Islamabad',
        shopType: 'retailer',
        status: 'rejected',
        createdAt: new Date()
      }
    ];

    requests.forEach(req => {
      const ref = doc(db, 'seller_requests', req.id);
      batch.set(ref, req);
    });

    await batch.commit();
    console.log('Sample data successfully seeded to Firestore!');
    return true;
  } catch (error) {
    console.error('Error seeding data: ', error);
    throw error;
  }
}
