import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Store, 
  BookOpen, 
  FileCheck, 
  Moon, 
  Sun,
  BookMarked,
  Sparkles,
  Image,
  ShoppingBag,
  LogOut
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase';

export default function Layout() {
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const formatDayAndMonth = () => {
      const options: Intl.DateTimeFormatOptions = { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
      };
      setCurrentDate(new Date().toLocaleDateString('en-US', options).toUpperCase());
    };
    formatDayAndMonth();
    // Update every minute in case they leave it open
    const interval = setInterval(formatDayAndMonth, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="sidebar-header">
            <BookMarked size={28} />
            <h2>Bookloop Admin</h2>
          </div>

          <div className="sidebar-profile">
            <div className="profile-info">
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop" 
                alt="Admin Profile" 
                className="profile-avatar"
              />
              <div className="profile-meta">
                <span className="profile-date">{currentDate || 'MONDAY, MARCH 24'}</span>
                <span className="profile-greeting">Welcome back, Admin!</span>
              </div>
            </div>
            <div className="profile-actions">
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Theme mode</span>
              <div className="mode-toggle">
                <button className="mode-btn" title="Light Mode">
                  <Sun size={14} />
                </button>
                <button className="mode-btn active" title="Dark Mode">
                  <Moon size={14} />
                </button>
              </div>
            </div>
          </div>

          <nav className="sidebar-nav">
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              end
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink 
              to="/users" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Users size={18} />
              <span>Users</span>
            </NavLink>
            <NavLink 
              to="/sellers" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Store size={18} />
              <span>Book Owners</span>
            </NavLink>
            <NavLink 
              to="/books" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <BookOpen size={18} />
              <span>Books Catalog</span>
            </NavLink>
            <NavLink 
              to="/seller-requests" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <FileCheck size={18} />
              <span>Seller Requests</span>
            </NavLink>
            <NavLink 
              to="/ads" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Image size={18} />
              <span>Ads Management</span>
            </NavLink>
            <NavLink 
              to="/marketplace" 
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <ShoppingBag size={18} />
              <span>Marketplace</span>
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <button 
            className="btn-widget" 
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}
            onClick={() => signOut(auth)}
          >
            <LogOut size={16} />
            <span>Secure Logout</span>
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
