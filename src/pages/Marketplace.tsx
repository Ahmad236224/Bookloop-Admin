import { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useRealtimeData } from '../hooks/useRealtimeData';
import {
  ShoppingBag, Search, Tag, TrendingUp, BookOpen, Eye, EyeOff,
  Star, Trash2, Plus, Edit3, CheckCircle2, XCircle, Zap,
  ArrowUpRight, BarChart2, Image, X, Save
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface Ad {
  id: string;
  title: string;
  imageBase64: string;
  isActive: boolean;
  createdAt?: any;
}

interface Offer {
  id: string;
  title: string;
  discount: string;
  validUntil: string;
  shopName: string;
  isActive: boolean;
}

export default function Marketplace() {
  const { books, sellers, orders, loading } = useRealtimeData();
  const [ads, setAds] = useState<Ad[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'ads' | 'offers'>('overview');

  // Offer modal state
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Partial<Offer> | null>(null);
  const [offerForm, setOfferForm] = useState({ title: '', discount: '', validUntil: '', shopName: '', isActive: true });

  useEffect(() => {
    // Listen to ads
    const unsubAds = onSnapshot(collection(db, 'ads'), snap => {
      setAds(snap.docs.map(d => ({ id: d.id, ...d.data() } as Ad)));
    });
    // Listen to special_offers
    const unsubOffers = onSnapshot(collection(db, 'special_offers'), snap => {
      setOffers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Offer)));
    });
    return () => { unsubAds(); unsubOffers(); };
  }, []);

  // Stats
  const availableBooks = books.filter(b => b.status === 'available').length;
  const soldBooks = books.filter(b => b.status === 'sold').length;
  const activeAds = ads.filter(a => a.isActive).length;
  const totalOrders = orders.filter((o: any) => o.status !== 'cancelled').length;

  const categories = Array.from(new Set(books.map(b => b.category).filter(Boolean)));

  const filteredBooks = books.filter(b => {
    const s = search.toLowerCase();
    const matchSearch = !search ||
      b.title?.toLowerCase().includes(s) ||
      b.author?.toLowerCase().includes(s);
    const matchCat = categoryFilter === 'all' || b.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const getOwnerName = (book: any) => {
    if ((book as any).ownerName) return (book as any).ownerName;
    const seller = sellers.find(s => s.id === (book as any).sellerId);
    return seller?.shopName || seller?.fullName || 'Unknown';
  };

  const handleToggleAdStatus = async (ad: Ad) => {
    await updateDoc(doc(db, 'ads', ad.id), { isActive: !ad.isActive });
  };

  const handleDeleteAd = async (id: string) => {
    if (!confirm('Delete this ad?')) return;
    await deleteDoc(doc(db, 'ads', id));
  };

  const handleUpdateBookStatus = async (bookId: string, status: string) => {
    await updateDoc(doc(db, 'books', bookId), { status });
  };

  const openOfferModal = (offer?: Offer) => {
    if (offer) {
      setEditingOffer(offer);
      setOfferForm({ title: offer.title, discount: offer.discount, validUntil: offer.validUntil, shopName: offer.shopName, isActive: offer.isActive });
    } else {
      setEditingOffer(null);
      setOfferForm({ title: '', discount: '', validUntil: '', shopName: '', isActive: true });
    }
    setShowOfferModal(true);
  };

  const handleSaveOffer = async () => {
    if (!offerForm.title || !offerForm.discount) return;
    if (editingOffer?.id) {
      await updateDoc(doc(db, 'special_offers', editingOffer.id), { ...offerForm });
    } else {
      await addDoc(collection(db, 'special_offers'), { ...offerForm, createdAt: serverTimestamp() });
    }
    setShowOfferModal(false);
  };

  const handleDeleteOffer = async (id: string) => {
    if (!confirm('Delete this offer?')) return;
    await deleteDoc(doc(db, 'special_offers', id));
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=300&auto=format&fit=crop';

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner" />
        <div className="loading-text">Loading marketplace data...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-section">
          <h1>Marketplace</h1>
          <p>Manage what buyers see — listings, ads, offers, and categories</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => { setActiveTab('ads'); }}>
            <Image size={16} />
            <span>Manage Ads</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="premium-tabs" style={{ marginBottom: '1.5rem' }}>
        {(['overview', 'listings', 'ads', 'offers'] as const).map(tab => (
          <button
            key={tab}
            className={`premium-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <>
          {/* Stats */}
          <div className="quick-stats-row">
            <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(59,130,246,0.2)' }}>
              <span className="stat-label" style={{ color: 'var(--accent-primary)' }}>Available Books</span>
              <span className="stat-value">{availableBooks}</span>
            </div>
            <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(16,185,129,0.2)' }}>
              <span className="stat-label" style={{ color: '#10b981' }}>Sold Books</span>
              <span className="stat-value">{soldBooks}</span>
            </div>
            <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(139,92,246,0.2)' }}>
              <span className="stat-label" style={{ color: 'var(--accent-secondary)' }}>Active Ads</span>
              <span className="stat-value">{activeAds}</span>
            </div>
            <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(245,158,11,0.2)' }}>
              <span className="stat-label" style={{ color: '#f59e0b' }}>Total Orders</span>
              <span className="stat-value">{totalOrders}</span>
            </div>
          </div>

          {/* Category breakdown */}
          <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '1.5rem' }}>
            <div className="glass-card">
              <div className="panel-header-section">
                <h3 className="panel-title">Category Breakdown</h3>
                <BarChart2 size={16} style={{ color: 'var(--text-muted)' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {categories.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No categories yet.</p>}
                {categories.map(cat => {
                  const count = books.filter(b => b.category === cat).length;
                  const pct = books.length ? Math.round((count / books.length) * 100) : 0;
                  return (
                    <div key={cat}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{cat}</span>
                        <span style={{ color: 'var(--text-muted)' }}>{count} books · {pct}%</span>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '4px', transition: 'width 0.4s' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent activity */}
            <div className="glass-card">
              <div className="panel-header-section">
                <h3 className="panel-title">Recent Listings</h3>
                <Link to="/books" className="circle-btn"><ArrowUpRight size={14} /></Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {books.slice(0, 5).map(book => (
                  <div key={book.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img
                      src={(book as any).imageUrl || fallbackImage}
                      alt={book.title}
                      style={{ width: 38, height: 38, borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-glass)' }}
                      onError={e => { (e.target as HTMLImageElement).src = fallbackImage; }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{book.title}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>by {book.author}</div>
                    </div>
                    <span className={`status-badge ${book.status}`}>{book.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* LISTINGS TAB */}
      {activeTab === 'listings' && (
        <>
          <div className="filter-bar" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div className="search-input-wrapper" style={{ minWidth: '260px' }}>
              <Search size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Search by title or author..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select className="select-input" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div className="glass-card">
            <div className="panel-header-section">
              <h3 className="panel-title">Live Marketplace Listings</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{filteredBooks.length} listings</span>
            </div>
            <div className="table-wrapper">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Owner</th>
                    <th>Category</th>
                    <th>Buyer Price</th>
                    <th>Condition</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBooks.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>No listings found.</td></tr>
                  ) : filteredBooks.map(book => (
                    <tr key={book.id}>
                      <td>
                        <div className="user-cell">
                          <img
                            src={(book as any).imageUrl || fallbackImage}
                            alt={book.title}
                            style={{ width: 36, height: 36, borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-glass)', flexShrink: 0 }}
                            onError={e => { (e.target as HTMLImageElement).src = fallbackImage; }}
                          />
                          <div>
                            <div className="user-detail-name">{book.title}</div>
                            <div className="user-detail-sub">by {book.author}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{getOwnerName(book)}</td>
                      <td>
                        <span style={{ fontSize: '0.78rem', background: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: '4px' }}>
                          {book.category || 'General'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>PKR {book.buyerPrice}</td>
                      <td style={{ fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: 600 }}>{book.condition}</td>
                      <td><span className={`status-badge ${book.status}`}>{book.status}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          {book.status !== 'available' && (
                            <button className="circle-btn" style={{ borderColor: 'rgba(16,185,129,0.2)' }} onClick={() => handleUpdateBookStatus(book.id, 'available')} title="Mark Available">
                              <CheckCircle2 size={13} style={{ color: '#10b981' }} />
                            </button>
                          )}
                          {book.status !== 'archived' && (
                            <button className="circle-btn" style={{ borderColor: 'rgba(245,158,11,0.2)' }} onClick={() => handleUpdateBookStatus(book.id, 'archived')} title="Archive">
                              <EyeOff size={13} style={{ color: '#f59e0b' }} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ADS TAB */}
      {activeTab === 'ads' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Ads appear as a carousel banner on the buyer's home screen.</p>
            <Link to="/ads" className="btn btn-primary">
              <Plus size={16} />
              <span>Add New Ad</span>
            </Link>
          </div>
          <div className="books-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {ads.length === 0 && (
              <div className="glass-card empty-state" style={{ gridColumn: '1/-1' }}>
                <Image size={40} />
                <p>No ads yet. Create one from the Ads Management page.</p>
              </div>
            )}
            {ads.map(ad => (
              <div key={ad.id} className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ aspectRatio: '16/7', borderRadius: '10px', overflow: 'hidden', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)' }}>
                  {ad.imageBase64 ? (
                    <img src={ad.imageBase64} alt={ad.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <Image size={32} style={{ color: 'var(--text-muted)' }} />
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem' }}>{ad.title || 'Untitled Ad'}</span>
                  <span className={`status-badge ${ad.isActive ? 'active' : 'inactive'}`}>
                    {ad.isActive ? 'Live' : 'Hidden'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className={`btn ${ad.isActive ? 'btn-reject' : 'btn-approve'}`}
                    style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem' }}
                    onClick={() => handleToggleAdStatus(ad)}
                  >
                    {ad.isActive ? <><EyeOff size={13} /> Hide</> : <><Eye size={13} /> Show</>}
                  </button>
                  <button
                    className="btn"
                    style={{ padding: '0.45rem 0.7rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', color: '#ef4444' }}
                    onClick={() => handleDeleteAd(ad.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* OFFERS TAB */}
      {activeTab === 'offers' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Special offers shown in the buyer's marketplace home.</p>
            <button className="btn btn-primary" onClick={() => openOfferModal()}>
              <Plus size={16} />
              <span>Add Offer</span>
            </button>
          </div>

          <div className="glass-card">
            <div className="panel-header-section">
              <h3 className="panel-title">Special Offers</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{offers.length} offers</span>
            </div>
            <div className="table-wrapper">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>Offer Title</th>
                    <th>Discount</th>
                    <th>Shop Name</th>
                    <th>Valid Until</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                      No special offers yet. Click "Add Offer" to create one.
                    </td></tr>
                  ) : offers.map(offer => (
                    <tr key={offer.id}>
                      <td><div className="user-detail-name">{offer.title}</div></td>
                      <td>
                        <span style={{ fontWeight: 700, color: '#10b981', fontSize: '0.9rem' }}>{offer.discount}</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.83rem' }}>{offer.shopName}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{offer.validUntil}</td>
                      <td><span className={`status-badge ${offer.isActive ? 'active' : 'inactive'}`}>{offer.isActive ? 'Active' : 'Hidden'}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button className="circle-btn" onClick={() => openOfferModal(offer)} title="Edit"><Edit3 size={13} /></button>
                          <button
                            className="circle-btn"
                            style={{ borderColor: offer.isActive ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)' }}
                            onClick={() => updateDoc(doc(db, 'special_offers', offer.id), { isActive: !offer.isActive })}
                            title={offer.isActive ? 'Hide' : 'Show'}
                          >
                            {offer.isActive ? <EyeOff size={13} style={{ color: '#ef4444' }} /> : <Eye size={13} style={{ color: '#10b981' }} />}
                          </button>
                          <button
                            className="circle-btn"
                            style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.2)' }}
                            onClick={() => handleDeleteOffer(offer.id)}
                            title="Delete"
                          >
                            <Trash2 size={13} style={{ color: '#ef4444' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* OFFER MODAL */}
      {showOfferModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card" style={{ width: '440px', maxWidth: '90vw', display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 600 }}>{editingOffer ? 'Edit Offer' : 'New Special Offer'}</h3>
              <button className="circle-btn" onClick={() => setShowOfferModal(false)}><X size={16} /></button>
            </div>
            {(['title', 'discount', 'shopName', 'validUntil'] as const).map(field => (
              <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {field === 'validUntil' ? 'Valid Until' : field.charAt(0).toUpperCase() + field.slice(1)}
                </label>
                <input
                  type="text"
                  className="search-input"
                  style={{ paddingLeft: '0.8rem', width: '100%' }}
                  placeholder={field === 'discount' ? 'e.g. 30% OFF or Buy 2 Get 1' : ''}
                  value={offerForm[field]}
                  onChange={e => setOfferForm(f => ({ ...f, [field]: e.target.value }))}
                />
              </div>
            ))}
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <input type="checkbox" checked={offerForm.isActive} onChange={e => setOfferForm(f => ({ ...f, isActive: e.target.checked }))} />
              Show this offer in the buyer marketplace
            </label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowOfferModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSaveOffer}>
                <Save size={15} /> Save Offer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
