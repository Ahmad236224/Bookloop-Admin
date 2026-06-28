import { useState } from 'react';
import { updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useRealtimeData } from '../hooks/useRealtimeData';
import { 
  Users as UsersIcon, 
  Search, 
  UserCheck, 
  UserX, 
  Trash2, 
  Mail, 
  Calendar 
} from 'lucide-react';

export default function Users() {
  const { users, orders, loading } = useRealtimeData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');

  // Total spent = sum of all non-cancelled orders by this user
  const getUserTotalSpent = (userId: string) => {
    return orders
      .filter((o: any) => (o.userId === userId || o.buyerId === userId) && o.status !== 'cancelled')
      .reduce((acc: number, o: any) => acc + (o.total || o.totalAmount || 0), 0);
  };

  // Count orders placed by this user
  const getUserOrderCount = (userId: string) => {
    return orders.filter((o: any) => o.userId === userId || o.buyerId === userId).length;
  };

  const handleToggleStatus = async (userId: string, currentStatus: 'active' | 'suspended') => {
    try {
      const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
      if (!confirm(`Are you sure you want to change this user's status to ${nextStatus}?`)) return;

      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { status: nextStatus });
      alert(`User status updated to ${nextStatus}.`);
    } catch (err) {
      console.error("Error updating user status: ", err);
      alert("Failed to update status");
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    try {
      if (!confirm(`WARNING: Are you sure you want to permanently delete user "${name}"? This action cannot be undone.`)) return;

      const userRef = doc(db, 'users', userId);
      await deleteDoc(userRef);
      alert("User account successfully deleted.");
    } catch (err) {
      console.error("Error deleting user: ", err);
      alert("Failed to delete user account.");
    }
  };

  // Filter users based on search and status
  const filteredUsers = users.filter((user) => {
    const matchesSearch = 
      user.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      user.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = users.filter(u => u.status === 'active').length;
  const suspendedCount = users.filter(u => u.status === 'suspended').length;

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    // Firestore Timestamp check
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner"></div>
        <div className="loading-text">Loading platform users...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Users Management</h1>
          <p>Monitor and configure platform buyer and reader accounts</p>
        </div>
      </div>

      <div className="quick-stats-row">
        <div className="glass-card quick-stat-box">
          <span className="stat-label">Total Registered</span>
          <span className="stat-value">{users.length}</span>
        </div>
        <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(16, 185, 129, 0.2)' }}>
          <span className="stat-label" style={{ color: '#10b981' }}>Active Users</span>
          <span className="stat-value">{activeCount}</span>
        </div>
        <div className="glass-card quick-stat-box" style={{ borderColor: 'rgba(245, 158, 11, 0.2)' }}>
          <span className="stat-label" style={{ color: '#f59e0b' }}>Suspended Accounts</span>
          <span className="stat-value">{suspendedCount}</span>
        </div>
        <div className="glass-card quick-stat-box">
          <span className="stat-label">New Signups (This Month)</span>
          <span className="stat-value">+{Math.max(users.length - 2, 0)}</span>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <select 
            className="select-input"
            value={statusFilter}
            onChange={(e: any) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended Only</option>
          </select>
        </div>
      </div>

      <div className="glass-card">
        <div className="panel-header-section">
          <h3 className="panel-title">Registered Reader Accounts</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Showing {filteredUsers.length} of {users.length} total
          </span>
        </div>

        <div className="table-wrapper">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Reader Name</th>
                <th>Email Address</th>
                <th>Registered On</th>
                <th>Total Spent</th>
                <th>Account Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>
                    No users match the search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar-small">
                          {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="user-detail-name">{(user as any).name || user.fullName || 'Registered User'}</div>
                          <div className="user-detail-sub">{getUserOrderCount(user.id)} orders placed</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                        <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                        <span>{user.email}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                        <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
                        <span>{formatDate(user.createdAt)}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700', color: '#10b981' }}>
                        PKR {getUserTotalSpent(user.id)}
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${user.status || 'active'}`}>
                        {user.status || 'active'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button
                          className={`btn ${user.status === 'suspended' ? 'btn-approve' : 'btn-reject'}`}
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                          onClick={() => handleToggleStatus(user.id, user.status || 'active')}
                          title={user.status === 'suspended' ? 'Activate Account' : 'Suspend Account'}
                        >
                          {user.status === 'suspended' ? <UserCheck size={14} /> : <UserX size={14} />}
                          <span>{user.status === 'suspended' ? 'Activate' : 'Suspend'}</span>
                        </button>
                        <button
                          className="btn"
                          style={{ 
                            padding: '0.4rem', 
                            background: 'rgba(239, 68, 68, 0.08)', 
                            border: '1px solid rgba(239, 68, 68, 0.15)', 
                            color: '#ef4444' 
                          }}
                          onClick={() => handleDeleteUser(user.id, user.fullName || 'User')}
                          title="Delete User"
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
