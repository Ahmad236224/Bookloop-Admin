import { useState } from 'react';
import { updateDoc, doc, setDoc, getDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../../firebase';
import type { SellerRequest } from '../types';
import { Check, X, Store, Mail, Phone, MapPin, User, FileText, Search } from 'lucide-react';
import { useRealtimeData } from '../hooks/useRealtimeData';

export default function SellerRequests() {
  const { sellerRequests, loading } = useRealtimeData();
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [search, setSearch] = useState('');

  const handleStatusUpdate = async (id: string, newStatus: 'approved' | 'rejected') => {
    try {
      if (!confirm(`Are you sure you want to ${newStatus} this request?`)) return;

      const requestRef = doc(db, 'seller_requests', id);
      const requestDoc = await getDoc(requestRef);
      
      if (!requestDoc.exists()) {
        alert("Request not found");
        return;
      }

      const requestData = requestDoc.data() as SellerRequest;

      // Update request status in Firestore (triggers real-time listener update)
      await updateDoc(requestRef, { status: newStatus });

      // If approved, create Firebase Auth user and seller document in sellers collection
      if (newStatus === 'approved') {
        try {
          // Create Firebase Auth user
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            requestData.email,
            requestData.password || "TempPass123!" // Password stored from request form
          );
          const userId = userCredential.user.uid;

          // Create seller document in sellers collection using the auth user ID
          const sellerRef = doc(db, 'sellers', userId);
          await setDoc(sellerRef, {
            id: userId,
            fullName: requestData.fullName,
            shopName: requestData.shopName,
            email: requestData.email,
            phone: requestData.phone,
            cnic: requestData.cnic,
            address: requestData.address,
            shopType: requestData.shopType,
            status: 'active',
            createdAt: requestData.createdAt || new Date(),
            approvedAt: new Date(),
          });

          // Update the seller_requests document to use the auth user ID
          await updateDoc(requestRef, { authUserId: userId });
          alert(`Seller request approved and shop account successfully created for "${requestData.shopName}"!`);
        } catch (authError: any) {
          console.error("Error creating auth user: ", authError);
          if (authError.code === 'auth/email-already-in-use') {
            alert("A user with this email already exists. Creating the seller record using the existing ID.");
            // Still create seller document with request ID
            const sellerRef = doc(db, 'sellers', id);
            await setDoc(sellerRef, {
              id: id,
              fullName: requestData.fullName,
              shopName: requestData.shopName,
              email: requestData.email,
              phone: requestData.phone,
              cnic: requestData.cnic,
              address: requestData.address,
              shopType: requestData.shopType,
              status: 'active',
              createdAt: requestData.createdAt || new Date(),
              approvedAt: new Date(),
            });
          } else {
            throw authError;
          }
        }
      } else {
        alert("Seller registration request has been rejected.");
      }
    } catch (error) {
      console.error("Error updating status: ", error);
      alert("Failed to update request status");
    }
  };

  // Filter requests based on status tab and search queries
  const filteredRequests = sellerRequests.filter((req) => {
    const matchesStatus = req.status === filter;
    const matchesSearch = 
      req.shopName?.toLowerCase().includes(search.toLowerCase()) ||
      req.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      req.email?.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner"></div>
        <div className="loading-text">Loading seller registration requests...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Seller Requests</h1>
          <p>Review and authorize new book shop owners on Bookloop</p>
        </div>
        <div className="premium-tabs">
          {(['pending', 'approved', 'rejected'] as const).map((status) => {
            const count = sellerRequests.filter(r => r.status === status).length;
            return (
              <button
                key={status}
                className={`premium-tab ${filter === status ? 'active' : ''}`}
                onClick={() => setFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by shop, owner or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Showing {filteredRequests.length} of {sellerRequests.filter(r => r.status === filter).length} requests
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="glass-card empty-state">
          <Store size={48} />
          <p>No {filter} seller requests found matching your query.</p>
        </div>
      ) : (
        <div className="requests-grid">
          {filteredRequests.map((request) => (
            <div key={request.id} className="glass-card request-card">
              <div 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  borderBottom: '1px solid var(--border-glass)',
                  paddingBottom: '1rem',
                  marginBottom: '1rem'
                }}
              >
                <div className="shop-info">
                  <Store size={20} style={{ color: 'var(--accent-primary)' }} />
                  <h3 style={{ margin: 0, color: 'white', fontWeight: 600 }}>{request.shopName}</h3>
                </div>
                <span className={`status-badge ${request.status}`}>{request.status}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                <div className="info-row">
                  <User size={16} />
                  <span>{request.fullName}</span>
                </div>
                <div className="info-row">
                  <Mail size={16} />
                  <span>{request.email}</span>
                </div>
                <div className="info-row">
                  <Phone size={16} />
                  <span>{request.phone}</span>
                </div>
                <div className="info-row">
                  <FileText size={16} />
                  <span>CNIC: {request.cnic}</span>
                </div>
                <div className="info-row">
                  <MapPin size={16} />
                  <span style={{ fontSize: '0.85rem', lineHeight: 1.35 }}>{request.address}</span>
                </div>
                <div className="info-row" style={{ marginTop: '0.25rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Shop Type:</span>
                  <span style={{ color: 'white', fontSize: '0.82rem', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '4px' }}>
                    {request.shopType}
                  </span>
                </div>
              </div>

              {request.status === 'pending' && (
                <div 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '0.75rem',
                    borderTop: '1px solid var(--border-glass)',
                    paddingTop: '1rem',
                    marginTop: '1.25rem'
                  }}
                >
                  <button
                    className="btn btn-reject"
                    onClick={() => handleStatusUpdate(request.id, 'rejected')}
                  >
                    <X size={16} /> Reject
                  </button>
                  <button
                    className="btn btn-approve"
                    onClick={() => handleStatusUpdate(request.id, 'approved')}
                  >
                    <Check size={16} /> Approve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
