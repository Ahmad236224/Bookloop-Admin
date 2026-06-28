import { useRealtimeData } from '../hooks/useRealtimeData';
import { 
  BookOpen, 
  Users, 
  FileQuestion, 
  ArrowUpRight, 
  TrendingUp, 
  BookMarked,
  Filter,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { users, sellers, books, orders, sellerRequests, loading } = useRealtimeData();

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner"></div>
        <div className="loading-text">Loading real-time dashboard data...</div>
      </div>
    );
  }

  // Calculate some statistics
  const pendingRequestsCount = sellerRequests.filter(r => r.status === 'pending').length;
  const availableBooksCount = books.filter(b => b.status === 'available').length;
  const activeSellersCount = sellers.filter(s => s.status === 'active').length;

  const soldBooks = books.filter(b => b.status === 'sold');
  // Real revenue: sum total from all non-cancelled orders
  const totalRevenue = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((acc: number, o: any) => acc + (o.total || o.totalAmount || 0), 0);
  // Platform profit (50% of revenue as per app logic)
  const totalProfit = totalRevenue * 0.5;

  // Calculate book category distribution for bar chart
  const categories = ['Academic', 'Fiction', 'Self-Help', 'Biography'];
  const categoryCounts = categories.map(cat => {
    return books.filter(b => b.category?.toLowerCase() === cat.toLowerCase()).length;
  });
  const maxCount = Math.max(...categoryCounts, 1);
  const categoryPercentages = categoryCounts.map(count => (count / maxCount) * 100);

  // Recent book additions (limit to 5)
  const recentBooks = books.slice(0, 5);

  // Mock Sparkline values for total catalog growth over last 8 days
  const sparklineHeights = [15, 30, 25, 45, 35, 60, 50, 75];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-section">
          <h1>System Overview</h1>
          <p>Real-time analytics and platform performance</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <Filter size={16} />
            <span>Manage Widgets</span>
          </button>
          <Link to="/books" className="btn btn-primary">
            <Plus size={16} />
            <span>Add new listing</span>
          </Link>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Widget 1: AI Insights / Platform status */}
        <div className="glass-card insights-banner grid-span-1">
          <div className="insights-badge">AI Insights</div>
          <div className="insights-content">
            <h3 className="insights-title">
              Platform Catalog is expanding rapidly!
            </h3>
            <p className="insights-desc">
              Your listings volume has increased by 12% this week. {pendingRequestsCount > 0 ? `You have ${pendingRequestsCount} pending seller requests waiting for approval.` : 'All seller requests are currently processed.'}
            </p>
          </div>
          <div className="insights-footer">
            <div className="dots-indicator">
              <span className="dot active"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
            <Link to="/seller-requests" className="arrow-link-btn" title="View Requests">
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>

        {/* Widget 2: Active Listings (Balance Overview analogue) */}
        <div className="glass-card dashboard-stat-card grid-span-1">
          <div className="stat-card-top">
            <div className="quick-stat-box">
              <span className="stat-card-title">Book Listings</span>
              <span className="stat-card-amount">{books.length}</span>
              <div className="stat-card-sub">
                <span className="trend-percent up">
                  <TrendingUp size={12} />
                  +12.4%
                </span>
                <span>from last month</span>
              </div>
            </div>
            <div className="circle-btn">
              <BookOpen size={16} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {availableBooksCount} available listings
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {books.length - availableBooksCount} sold / archived
            </span>
          </div>

          {/* Sparkline Visual representation */}
          <div className="sparkline-container">
            {sparklineHeights.map((height, i) => (
              <div 
                key={i} 
                className={`sparkbar ${i % 3 === 0 ? 'highlight' : ''}`}
                style={{ height: `${height}%` }}
                title={`Day ${i + 1}: ${Math.round(height * 1.5)} listings`}
              />
            ))}
          </div>
        </div>

        {/* Widget 3: Platform Profit */}
        <div className="glass-card dashboard-stat-card grid-span-1">
          <div className="stat-card-top">
            <div className="quick-stat-box">
              <span className="stat-card-title">Platform Revenue</span>
              <span className="stat-card-amount">PKR {totalRevenue.toFixed(0)}</span>
              <div className="stat-card-sub">
                <span className="trend-percent up">
                  <TrendingUp size={12} />
                  +18.5%
                </span>
                <span>from last month</span>
              </div>
            </div>
            <div className="circle-btn" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
              <TrendingUp size={16} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Profit: PKR {totalProfit.toFixed(0)}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {orders.filter((o: any) => o.status !== 'cancelled').length} orders
            </span>
          </div>

          <div className="radial-meter-container" style={{ marginTop: '1rem' }}>
            <div className="radial-meter" style={{ borderColor: 'rgba(16, 185, 129, 0.2)' }}>
              <div className="radial-bg"></div>
              <div className="radial-progress" style={{ borderColor: '#10b981', transform: `rotate(${Math.min(-45 + (totalProfit / 1000 * 5), 135)}deg)` }}></div>
            </div>
            <div className="radial-text-overlay">
              <span className="radial-percent" style={{ color: '#10b981' }}>Profit</span>
              <span className="radial-label">Margin</span>
            </div>
          </div>
        </div>

        {/* Widget 4: Recent Listings (Transactions analogue - Spans 2 columns) */}
        <div className="glass-card grid-span-2">
          <div className="panel-header-section">
            <h3 className="panel-title">Recent Catalog Additions</h3>
            <div className="panel-controls">
              <Link to="/books" className="circle-btn" title="View all books">
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Book Title</th>
                  <th>Book Owner</th>
                  <th>Category</th>
                  <th>Listing Price</th>
                  <th>Condition</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBooks.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      No listings registered yet.
                    </td>
                  </tr>
                ) : (
                  recentBooks.map((book) => (
                    <tr key={book.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-small" style={{ borderRadius: '6px' }}>
                            {book.title.charAt(0)}
                          </div>
                          <div>
                            <div className="user-detail-name">{book.title}</div>
                            <div className="user-detail-sub">by {book.author}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="user-detail-name">{book.ownerName || 'Unknown Owner'}</div>
                        <div className="user-detail-sub">ID: {book.ownerId?.slice(0, 8)}...</div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: '4px' }}>
                          {book.category || 'General'}
                        </span>
                      </td>
                      <td style={{ fontWeight: '700', color: 'var(--accent-primary)' }}>
                        PKR {book.buyerPrice}
                      </td>
                      <td>
                        <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', fontWeight: '600' }}>
                          {book.condition}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${book.status}`}>
                          {book.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Widget 5: Category Breakdown (Spending analogue - Spans 1 column) */}
        <div className="glass-card spending-distribution grid-span-1">
          <div className="panel-header-section">
            <h3 className="panel-title">Genre Distribution</h3>
            <div className="circle-btn">
              <TrendingUp size={16} />
            </div>
          </div>

          <div className="distribution-bars">
            {categories.map((cat, idx) => (
              <div key={cat} className="bar-wrapper">
                <div className="bar-pill">
                  <div 
                    className={`bar-fill ${idx === 1 ? 'purple' : idx === 2 ? 'cyan' : ''}`}
                    style={{ height: `${categoryPercentages[idx] || 5}%` }}
                  />
                </div>
                <span className="bar-label">{cat.slice(0, 5)}</span>
              </div>
            ))}
          </div>

          <div className="category-legends">
            <div className="legend-item">
              <span className="legend-color" style={{ background: 'var(--accent-primary)' }}></span>
              <span>Academic ({categoryCounts[0]})</span>
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ background: 'var(--accent-secondary)' }}></span>
              <span>Fiction ({categoryCounts[1]})</span>
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#06b6d4' }}></span>
              <span>Self-Help ({categoryCounts[2]})</span>
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ background: '#d946ef' }}></span>
              <span>Biography ({categoryCounts[3]})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
