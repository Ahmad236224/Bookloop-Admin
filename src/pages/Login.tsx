import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import { AlertCircle, ArrowRight, BookOpen, Download, Star, Shield, Zap, Users, TrendingUp, ChevronRight } from 'lucide-react';

export default function Login() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      setError(null);
      setLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      if (result.user.email !== 'bookloop1903@gmail.com') {
        await signOut(auth);
        setError("Unauthorized access. This area is restricted to the administrator.");
      } else {
        navigate('/');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <BookOpen size={22} />,
      title: "Circular Book Economy",
      desc: "Give used books a second life. Sellers list, buyers discover — all in one seamless marketplace."
    },
    {
      icon: <Users size={22} />,
      title: "Buyer & Seller Ecosystem",
      desc: "Dual-role platform where anyone can buy or sell textbooks, novels, and academic resources."
    },
    {
      icon: <Shield size={22} />,
      title: "Secure Transactions",
      desc: "Every order is tracked end-to-end with real-time status updates from seller to your doorstep."
    },
    {
      icon: <Zap size={22} />,
      title: "Instant Notifications",
      desc: "Stay informed on order placements, status changes, and new listings in real time."
    },
    {
      icon: <TrendingUp size={22} />,
      title: "Seller Analytics",
      desc: "Track earnings, manage inventory, and monitor order performance from your seller dashboard."
    },
    {
      icon: <Star size={22} />,
      title: "Curated Listings",
      desc: "Browse books by category, condition, and price — find exactly what you need, fast."
    },
  ];

  return (
    <div className="landing-page">
      {/* Ambient background effects */}
      <div className="landing-bg">
        <div className="bg-orb orb-1" />
        <div className="bg-orb orb-2" />
        <div className="bg-orb orb-3" />
      </div>



      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <Star size={12} />
            <span>Pakistan's Book Marketplace</span>
          </div>
          <h1 className="hero-title">
            Buy & Sell Books
            <span className="hero-gradient-text"> Smarter</span>
          </h1>
          <p className="hero-desc">
            BookLoop connects students and readers across Pakistan to trade used books at affordable prices.
            List your books in minutes. Find your next read instantly.
          </p>
          <div className="hero-cta-row">
            <a href="#download" className="cta-btn cta-primary">
              <Download size={18} />
              Download the App
            </a>
            <a href="#features" className="cta-btn cta-ghost">
              Learn More <ChevronRight size={16} />
            </a>
          </div>

          {/* Stats row */}
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="stat-num">500+</span>
              <span className="stat-lbl">Books Listed</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="stat-num">200+</span>
              <span className="stat-lbl">Active Users</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="stat-num">4.8★</span>
              <span className="stat-lbl">App Rating</span>
            </div>
          </div>
        </div>

        {/* Admin Login Card */}
        <div className="admin-login-card">
          <div className="card-glow" />
          <div className="card-header">
            <div className="admin-badge">
              <Shield size={12} />
              Admin Portal
            </div>
            <h2 className="card-title">Welcome <span className="muted-text">back</span></h2>
            <p className="card-subtitle">Sign in to manage BookLoop</p>
          </div>

          {error && (
            <div className="error-banner">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <div className="card-body">
            <button
              className="google-btn"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              {loading ? (
                <div className="spinner-small" />
              ) : (
                <>
                  <div className="google-btn-left">
                    <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span>Continue with Google</span>
                  </div>
                  <div className="google-btn-arrow">
                    <ArrowRight size={15} />
                  </div>
                </>
              )}
            </button>

            <p className="restricted-notice">
              <Shield size={12} />
              Restricted to authorized administrators only
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-header">
          <div className="section-badge">Features</div>
          <h2 className="section-title">Everything you need to <span className="hero-gradient-text">trade books</span></h2>
          <p className="section-desc">Built for students, readers, and book lovers across Pakistan.</p>
        </div>
        <div className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Download Section */}
      <section id="download" className="download-section">
        <div className="download-card">
          <div className="download-glow" />
          <div className="download-content">
            <div className="section-badge">Available Now</div>
            <h2 className="download-title">Get BookLoop on your phone</h2>
            <p className="download-desc">
              Download the BookLoop app and start buying or selling books today. Free to use, easy to set up.
            </p>
            <div className="download-btns">
              <a
                href="https://expo.dev/accounts/your-account/projects/bookcycle"
                target="_blank"
                rel="noopener noreferrer"
                className="dl-btn dl-primary"
              >
                <Download size={18} />
                <div>
                  <div className="dl-label">Download APK</div>
                  <div className="dl-sub">Android · Free</div>
                </div>
              </a>
            </div>
          </div>
          <div className="download-mockup">
            <div className="phone-frame">
              <div className="phone-screen">
                <div className="phone-notch" />
                <div className="phone-content">
                  <div className="phone-logo">
                    <BookOpen size={28} color="#00695C" />
                  </div>
                  <div className="phone-tagline">BookLoop</div>
                  <div className="phone-bars">
                    <div className="pb pb1" />
                    <div className="pb pb2" />
                    <div className="pb pb3" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-logo">
          <BookOpen size={16} />
          <span>BookLoop</span>
        </div>
        <p className="footer-copy">© 2025 BookLoop. All rights reserved.</p>
      </footer>
    </div>
  );
}
