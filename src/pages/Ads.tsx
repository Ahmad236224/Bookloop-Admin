import React, { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { ImagePlus, Trash2, CheckCircle, XCircle } from 'lucide-react';
import '../App.css'; // Assuming common styles

interface Ad {
  id: string;
  title: string;
  imageBase64: string;
  isActive: boolean;
  createdAt: any;
}

const Ads = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchAds = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'ads'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const adsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Ad[];
      setAds(adsList);
    } catch (error) {
      console.error('Error fetching ads:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG/JPEG).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!previewImage || !newTitle.trim()) {
      alert('Please provide both a title and an image.');
      return;
    }

    setUploading(true);
    try {
      const adData = {
        title: newTitle.trim(),
        imageBase64: previewImage,
        isActive: true,
        createdAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, 'ads'), adData);
      
      // Update local state directly to feel snappy
      setAds([{ id: docRef.id, ...adData } as Ad, ...ads]);
      
      // Reset form
      setNewTitle('');
      setPreviewImage(null);
      // Reset file input by finding it and clearing its value
      const fileInput = document.getElementById('ad-image-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
    } catch (error) {
      console.error('Error uploading ad:', error);
      alert('Failed to upload ad.');
    } finally {
      setUploading(false);
    }
  };

  const toggleStatus = async (adId: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'ads', adId), {
        isActive: !currentStatus
      });
      setAds(ads.map(ad => ad.id === adId ? { ...ad, isActive: !currentStatus } : ad));
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const handleDelete = async (adId: string) => {
    if (!window.confirm('Are you sure you want to delete this ad permanently?')) return;
    
    try {
      await deleteDoc(doc(db, 'ads', adId));
      setAds(ads.filter(ad => ad.id !== adId));
    } catch (error) {
      console.error('Error deleting ad:', error);
      alert('Failed to delete ad.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-section">
          <h1>Ads Management</h1>
          <p>Upload and manage promotional banners for the buyer mobile app</p>
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <div className="panel-header-section">
          <h3 className="panel-title">Add New Banner</h3>
        </div>
        
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Banner Title</label>
            <input 
              type="text" 
              className="search-input"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Summer Sale 50% Off" 
              style={{ width: '100%', marginBottom: '1rem', background: 'rgba(255, 255, 255, 0.03)' }}
            />
            
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Image File (PNG/JPEG)</label>
            <input 
              id="ad-image-upload"
              type="file" 
              accept="image/png, image/jpeg" 
              onChange={handleImageChange}
              style={{ 
                width: '100%', 
                padding: '0.5rem', 
                color: 'var(--text-primary)',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px dashed var(--border-glass)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.5rem'
              }}
            />

            <button 
              className="btn btn-primary" 
              onClick={handleUpload}
              disabled={uploading || !previewImage || !newTitle.trim()}
              style={{ opacity: uploading || !previewImage || !newTitle.trim() ? 0.6 : 1 }}
            >
              <ImagePlus size={16} />
              <span>{uploading ? 'Uploading...' : 'Upload Banner'}</span>
            </button>
          </div>
          
          <div style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Preview</label>
            {previewImage ? (
              <div style={{ position: 'relative', width: '100%', height: '180px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                <img src={previewImage} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <button 
                  onClick={() => setPreviewImage(null)}
                  className="circle-btn"
                  style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.6)', border: 'none' }}
                >
                  <XCircle size={16} style={{ color: 'white' }} />
                </button>
              </div>
            ) : (
              <div style={{ width: '100%', height: '180px', borderRadius: 'var(--radius-md)', border: '2px dashed var(--border-glass)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255, 255, 255, 0.02)' }}>
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  <ImagePlus size={32} style={{ margin: '0 auto 0.5rem auto', opacity: 0.5 }} />
                  <span style={{ fontSize: '0.85rem' }}>Image Preview</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="glass-card">
        <div className="panel-header-section">
          <h3 className="panel-title">Active & Past Banners</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Total uploaded: {ads.length}
          </span>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading banners...</div>
          ) : ads.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No banners uploaded yet. Upload your first promotional banner above!
            </div>
          ) : (
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Date Added</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {ads.map((ad) => (
                  <tr key={ad.id}>
                    <td>
                      <div style={{ width: '120px', height: '60px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                        <img src={ad.imageBase64} alt={ad.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-primary)' }}>{ad.title}</strong>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {ad.createdAt?.toDate ? ad.createdAt.toDate().toLocaleDateString() : 'Just now'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${ad.isActive ? 'active' : 'archived'}`}>
                        {ad.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <button 
                          className={`btn ${ad.isActive ? 'btn-secondary' : 'btn-approve'}`}
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                          onClick={() => toggleStatus(ad.id, ad.isActive)}
                          title={ad.isActive ? "Hide from App" : "Show in App"}
                        >
                          {ad.isActive ? <XCircle size={14} /> : <CheckCircle size={14} />}
                          <span>{ad.isActive ? 'Hide' : 'Show'}</span>
                        </button>
                        <button 
                          className="btn"
                          style={{ 
                            padding: '0.4rem', 
                            background: 'rgba(239, 68, 68, 0.08)', 
                            border: '1px solid rgba(239, 68, 68, 0.15)', 
                            color: '#ef4444' 
                          }}
                          onClick={() => handleDelete(ad.id)}
                          title="Delete permanently"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Ads;
