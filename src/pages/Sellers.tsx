import { useState } from 'react';
import { updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useRealtimeData } from '../hooks/useRealtimeData';
import { 
  Store, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  Trash2,
  BookOpen
} from 'lucide-react';

export default function Sellers() {
  const { sellers, books, orders, loading } = useRealtimeData();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'retailer' | 'wholesaler' | 'individual'>('all');

  const handleToggleStatus = async (sellerId: string, currentStatus: 'active' | 'suspended') => {
    try {
      const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
      if (!confirm(`Are you sure you want to change this shop owner's status to ${nextStatus}?`)) return;

      const sellerRef = doc(db, 'sellers', sellerId);
      await updateDoc(sellerRef, { status: nextStatus });
      alert(`Shop status updated to ${nextStatus}.`);
    } catch (err) {
      console.error("Error updating seller status: ", err);
      alert("Failed to update shop status.");
    }
  };

  const handleDeleteSeller = async (sellerId: string, shopName: string) => {
    try {
      if (!confirm(`WARNING: Are you sure you want to permanently delete shop "${shopName}"? All listed books for this owner will remain orphaned.`)) return;

      const sellerRef = doc(db, 'sellers', sellerId);
      await deleteDoc(sellerRef);
      alert("Seller shop successfully removed.");
    } catch (err) {
      console.error("Error deleting seller: ", err);
      alert("Failed to remove seller account.");
    }
  };

  // Filter sellers based on search query and shop type
  const filteredSellers = sellers.filter((seller) => {
    const matchesSearch = 
      seller.shopName?.toLowerCase().includes(search.toLowerCase()) ||
      seller.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      seller.email?.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = 
      typeFilter === 'all' || 
      seller.shopType?.toLowerCase() === typeFilter.toLowerCase();

    return matchesSearch && matchesType;
  });

  // Helper to count books for each seller in real-time
  const getBooksCount = (sellerId: string) => {
    return books.filter(b => (b as any).sellerId === sellerId).length;
  };

  // Real payout: sum seller's share from all non-cancelled orders
  const getSellerPayout = (sellerId: string) => {
    let total = 0;
    orders.forEach((order: any) => {
      if (order.status === 'cancelled') return;
      (order.items || []).forEach((item: any) => {
        if (item.sellerId === sellerId) {
          // sellerPrice is 50% of buyerPrice per app logic
          total += (item.price || 0) * (item.quantity || 1) * 0.5;
        }
      });
    });
    return total;
  };

  // Count active orders for a seller
  const getSellerOrderCount = (sellerId: string) => {
    return orders.filter((o: any) =>
      o.status !== 'cancelled' &&
      (o.items || []).some((item: any) => item.sellerId === sellerId)
    ).length;
  };

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner"></div>
        <div className="loading-text">Loading book shop owners...</div>
      </div>
    );
  }

  const activeSellers = sellers.filter(s => s.status === 'active').length;
  const suspendedSellers = sellers.filter(s => s.status === 'suspended').length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Book Owners (Sellers)</h1>
          <p>Supervise bookstore accounts, listings capacity, and verifications</p>
        </div>
      </div>

      <div className="quick-stats-row">
        <div className="glass-card quick-stat-box">
          <span className="stat-label">Total Book Owners</span>
          <span className="stat-value">{sellers.length}</span>
        </div>
        <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(16, 185, 129, 0.2)' }}>
          <span className="stat-label" style={{ color: '#10b981' }}>Active Shops</span>
          <span className="stat-value">{activeSellers}</span>
        </div>
        <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(245, 158, 11, 0.2)' }}>
          <span className="stat-label" style={{ color: '#f59e0b' }}>Suspended Shops</span>
          <span className="stat-value">{suspendedSellers}</span>
        </div>
        <div className="glass-card quick-stat-box">
          <span className="stat-label">Total Books Listed</span>
          <span className="stat-value">{books.length}</span>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search shops by name, owner, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select 
            className="select-input"
            value={typeFilter}
            onChange={(e: any) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Shop Types</option>
            <option value="retailer">Retailer / Bookstore</option>
            <option value="wholesaler">Wholesaler</option>
            <option value="individual">Individual Seller</option>
          </select>
        </div>
      </div>

      <div className="glass-card">
        <div className="panel-header-section">
          <h3 className="panel-title">Approved Bookstore Accounts</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Showing {filteredSellers.length} of {sellers.length} registered
          </span>
        </div>

        <div className="table-wrapper">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Shop Name & Owner</th>
                <th>Contact Info</th>
                <th>CNIC Verification</th>
                <th>Listed Books</th>
                <th>Total Payout</th>
                <th>Shop Type</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSellers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                    No bookstores found matching your search.
                  </td>
                </tr>
              ) : (
                filteredSellers.map((seller) => (
                  <tr key={seller.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar-small" style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-secondary)' }}>
                          <Store size={16} />
                        </div>
                        <div>
                          <div className="user-detail-name">{seller.shopName || 'Unnamed Shop'}</div>
                          <div className="user-detail-sub">Owner: {seller.fullName}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.82rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)' }}>
                          <Mail size={12} style={{ color: 'var(--text-muted)' }} /> {seller.email}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
                          <Phone size={12} style={{ color: 'var(--text-muted)' }} /> {seller.phone}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                          <MapPin size={12} /> {seller.address}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        <FileText size={14} style={{ color: 'var(--text-muted)' }} />
                        <span>{seller.cnic || 'Unverified'}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-primary)', fontWeight: '700' }}>
                        <BookOpen size={14} />
                        <span>{getBooksCount(seller.id)} books</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        <span style={{ color: '#f59e0b', fontWeight: '700', fontSize: '0.95rem' }}>
                          PKR {getSellerPayout(seller.id).toFixed(0)}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {getSellerOrderCount(seller.id)} orders
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.78rem', textTransform: 'capitalize', color: 'white', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '4px' }}>
                        {seller.shopType || 'Individual'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${seller.status || 'active'}`}>
                        {seller.status || 'active'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className={`btn ${seller.status === 'suspended' ? 'btn-approve' : 'btn-reject'}`}
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                          onClick={() => handleToggleStatus(seller.id, seller.status || 'active')}
                          title={seller.status === 'suspended' ? 'Activate Shop' : 'Suspend Shop'}
                        >
                          {seller.status === 'suspended' ? <UserCheck size={14} /> : <UserX size={14} />}
                          <span>{seller.status === 'suspended' ? 'Activate' : 'Suspend'}</span>
                        </button>
                        <button
                          className="btn"
                          style={{ 
                            padding: '0.4rem', 
                            background: 'rgba(239, 68, 68, 0.08)', 
                            border: '1px solid rgba(239, 68, 68, 0.15)', 
                            color: '#ef4444' 
                          }}
                          onClick={() => handleDeleteSeller(seller.id, seller.shopName || 'Bookstore')}
                          title="Delete Bookstore"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
