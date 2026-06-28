import { useState } from 'react';
import { updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useRealtimeData } from '../hooks/useRealtimeData';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Trash2, 
  Tag, 
  Store, 
  CheckCircle2, 
  XCircle, 
  Archive,
  BookMarked
} from 'lucide-react';

export default function Books() {
  const { books, sellers, loading } = useRealtimeData();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Look up seller name from sellers array using book's sellerId field
  const getOwnerName = (book: any) => {
    // First try the stored ownerName field
    if (book.ownerName) return book.ownerName;
    // Fall back to looking up by sellerId in sellers collection
    const seller = sellers.find(s => s.id === book.sellerId);
    if (seller) return seller.shopName || seller.fullName || 'Unknown';
    return 'Unknown Owner';
  };

  const handleUpdateStatus = async (bookId: string, newStatus: 'available' | 'sold' | 'archived') => {
    try {
      if (!confirm(`Are you sure you want to mark this listing as ${newStatus}?`)) return;

      const bookRef = doc(db, 'books', bookId);
      await updateDoc(bookRef, { status: newStatus });
      alert(`Book listing status updated to ${newStatus}.`);
    } catch (err) {
      console.error("Error updating book status: ", err);
      alert("Failed to update book status.");
    }
  };

  const handleDeleteBook = async (bookId: string, title: string) => {
    try {
      if (!confirm(`WARNING: Are you sure you want to permanently delete listing "${title}"? This cannot be undone.`)) return;

      const bookRef = doc(db, 'books', bookId);
      await deleteDoc(bookRef);
      alert("Listing successfully deleted.");
    } catch (err) {
      console.error("Error deleting book: ", err);
      alert("Failed to delete listing.");
    }
  };

  // Get list of unique categories from actual database books
  const databaseCategories = Array.from(new Set(books.map(b => b.category).filter(Boolean)));

  // Filter book array
  const filteredBooks = books.filter((book) => {
    const matchesSearch = 
      book.title?.toLowerCase().includes(search.toLowerCase()) ||
      book.author?.toLowerCase().includes(search.toLowerCase()) ||
      book.ownerName?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = 
      categoryFilter === 'all' || 
      book.category?.toLowerCase() === categoryFilter.toLowerCase();

    const matchesCondition = 
      conditionFilter === 'all' || 
      book.condition?.toLowerCase() === conditionFilter.toLowerCase();

    const matchesStatus = 
      statusFilter === 'all' || 
      book.status === statusFilter;

    return matchesSearch && matchesCategory && matchesCondition && matchesStatus;
  });

  const fallbackImage = "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=300&auto=format&fit=crop";

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner"></div>
        <div className="loading-text">Loading books catalog...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Books Catalog</h1>
          <p>Supervise book listings, pricing tiers, and conditions listed on the marketplace</p>
        </div>
      </div>

      <div className="filter-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div className="search-input-wrapper" style={{ minWidth: '260px' }}>
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, author, or shop..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <select 
            className="select-input"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Genres</option>
            <option value="academic">Academic / Textbooks</option>
            <option value="fiction">Fiction</option>
            <option value="self-help">Self-Help</option>
            <option value="biography">Biography</option>
            {databaseCategories.map(cat => (
              !['academic', 'fiction', 'self-help', 'biography'].includes(cat.toLowerCase()) && (
                <option key={cat} value={cat}>{cat}</option>
              )
            ))}
          </select>

          <select 
            className="select-input"
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
          >
            <option value="all">All Conditions</option>
            <option value="new">New</option>
            <option value="like new">Like New</option>
            <option value="very good">Very Good</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
          </select>

          <select 
            className="select-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="sold">Sold</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="glass-card empty-state">
          <BookMarked size={48} />
          <p>No listings found matching your configuration filters.</p>
        </div>
      ) : (
        <div className="books-grid">
          {filteredBooks.map((book) => (
            <div key={book.id} className="glass-card book-card">
              <div className="book-image-container">
                <img 
                  src={book.imageUrl || fallbackImage} 
                  alt={book.title} 
                  className="book-image"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = fallbackImage;
                  }}
                />
                <span className="book-condition-badge">{book.condition}</span>
              </div>

              <div className="book-card-info">
                <span className={`status-badge ${book.status}`} style={{ alignSelf: 'flex-start', marginBottom: '0.25rem' }}>
                  {book.status}
                </span>
                
                <h3 className="book-title" title={book.title}>{book.title}</h3>
                <span className="book-author">by {book.author}</span>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <Tag size={12} style={{ color: 'var(--text-muted)' }} />
                    <span>Genre: {book.category || 'General'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    <Store size={12} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ fontWeight: 500, color: 'white' }}>{getOwnerName(book)}</span>
                  </div>
                </div>

                <div className="book-pricing-details" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginTop: '0.5rem', marginBottom: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Original:</span>
                    <span style={{ textDecoration: 'line-through', color: 'var(--text-secondary)' }}>PKR {book.originalPrice}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Seller Payout (25%):</span>
                    <span style={{ color: '#f59e0b' }}>PKR {book.sellerPrice}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.2rem', marginTop: '0.2rem' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Listing Price (50%):</span>
                    <span style={{ color: '#10b981', fontWeight: 600 }}>PKR {book.buyerPrice}</span>
                  </div>
                </div>

                <div className="book-meta-footer" style={{ marginTop: 'auto' }}>
                  <span className="book-profit-badge" style={{ fontSize: '0.7rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                    Profit: PKR {(book.buyerPrice || 0) - (book.sellerPrice || 0)}
                  </span>
                  <div className="book-actions-overlay">
                    {book.status !== 'available' && (
                      <button
                        className="circle-btn"
                        style={{ borderColor: 'rgba(16, 185, 129, 0.2)' }}
                        onClick={() => handleUpdateStatus(book.id, 'available')}
                        title="Mark Available"
                      >
                        <CheckCircle2 size={14} style={{ color: '#10b981' }} />
                      </button>
                    )}
                    {book.status !== 'sold' && (
                      <button
                        className="circle-btn"
                        style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}
                        onClick={() => handleUpdateStatus(book.id, 'sold')}
                        title="Mark Sold"
                      >
                        <XCircle size={14} style={{ color: '#ef4444' }} />
                      </button>
                    )}
                    {book.status !== 'archived' && (
                      <button
                        className="circle-btn"
                        style={{ borderColor: 'rgba(245, 158, 11, 0.2)' }}
                        onClick={() => handleUpdateStatus(book.id, 'archived')}
                        title="Archive Listing"
                      >
                        <Archive size={14} style={{ color: '#f59e0b' }} />
                      </button>
                    )}
                    <button
                      className="circle-btn"
                      style={{ 
                        background: 'rgba(239, 68, 68, 0.08)', 
                        borderColor: 'rgba(239, 68, 68, 0.2)', 
                        marginLeft: '0.25rem' 
                      }}
                      onClick={() => handleDeleteBook(book.id, book.title)}
                      title="Delete Listing"
                    >
                      <Trash2 size={14} style={{ color: '#ef4444' }} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
