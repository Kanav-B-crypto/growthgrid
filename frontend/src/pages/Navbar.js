import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import '../App.css'; 

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = localStorage.getItem('userName') || 'User';
  
  // NEW: Disappearing greeting logic
  const [showGreeting, setShowGreeting] = useState(true);

  // Timer: Hide greeting after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowGreeting(false), 4000);
    return () => clearTimeout(timer); // Clean up the timer
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    navigate('/'); 
  };

  if (location.pathname === '/' || location.pathname === '/signup') return null;
  if (!localStorage.getItem('token')) return null;

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', backgroundColor: '#1e293b', color: 'white', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        
        {/* NEW: Clean, vector-style logo and branding */}
        <div style={{ backgroundColor: '#10b981', padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
            {/* Professional line-art logo SVG */}
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
        </div>
        <h2 style={{ margin: 0, fontSize: '22px', letterSpacing: '1px', fontWeight: '800' }}>GROWTHGRID</h2>
      </div>

      <div style={{ display: 'flex', gap: '25px', alignItems: 'center' }}>
        <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>Dashboard</Link>
        <Link to="/analytics" className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}>Analytics</Link>
        
        <div style={{ borderLeft: '1px solid #475569', paddingLeft: '20px', marginLeft: '10px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            
            {/* Dynamic Greeting with Fade logic */}
            {showGreeting && (
              <span style={{ fontSize: '14px', color: '#94a3b8' }}>
                Welcome, <strong style={{ color: '#f8fafc' }}>{userName}</strong>
              </span>
            )}
            
            <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;