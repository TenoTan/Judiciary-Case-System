import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import DashboardCard from "../components/DashboardCard";

function Home() {
  const [stats, setStats] = useState({ total: 0, pending: 0, closed: 0, recent: [] });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/cases/stats");
        setStats(res.data);
      } catch (err) { }
    };
    fetchStats();
  }, [])

  return (
    <div className="page-container mt-2">

      <div className="card border-0 shadow-lg mb-5 overflow-hidden position-relative" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: 'white' }}>
        
        <div style={{ position: 'absolute', top: '-50%', right: '-10%', width: '300px', height: '300px', background: 'rgba(37, 99, 235, 0.4)', filter: 'blur(80px)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-20%', left: '10%', width: '200px', height: '200px', background: 'rgba(20, 184, 166, 0.3)', filter: 'blur(60px)', borderRadius: '50%' }}></div>

        <div className="card-body p-5 position-relative z-1">
          <h1 className="display-4 fw-bold mb-3 text-white" style={{ letterSpacing: '-0.02em', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>Accelerating Justice.</h1>
          <p className="fs-5 fw-light w-md-75 mb-4 text-white" style={{ opacity: 0.9 }}>
            Monitor open cases, track legal evidence securely, and participate in streamlined judicial processes. Built for transparency.
          </p>
          <div className="d-flex gap-3 mt-4">
            <Link to="/file-case" className="btn btn-primary px-4 py-2 shadow-sm fs-6">Get Started</Link>
            <Link to="/track" className="btn btn-outline-light px-4 py-2 fs-6">Track Open Case</Link>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-5">
        <DashboardCard title="Total Cases Logged" value={stats.total} color="primary" />
        <DashboardCard title="Pending Actions" value={stats.pending} color="warning" />
        <DashboardCard title="Closed Resolutions" value={stats.closed} color="success" />
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-5">
        <div className="card-header bg-white border-bottom p-4">
          <h5 className="fw-bold mb-0">Live Platform Activity</h5>
        </div>
        <div className="card-body p-0">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light text-muted small text-uppercase">
              <tr>
                <th className="px-4 py-3">Case ID</th>
                <th className="py-3">Category</th>
                <th className="px-4 py-3 text-end">Current Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent && stats.recent.length > 0 ? stats.recent.map(r => (
                <tr key={r._id}>
                  <td className="px-4 py-3 fw-medium">#{r._id.toString().substring(0, 8).toUpperCase()}</td>
                  <td className="py-3 text-muted">{r.caseType}</td>
                  <td className="px-4 py-3 text-end"><span className={`badge px-3 py-2 rounded-pill ${r.status === 'Closed' ? 'badge-soft-success' : 'badge-soft-warning'}`}>{r.status}</span></td>
                </tr>
              )) : (
                <tr><td colSpan="3" className="text-center p-4 text-muted">No cases filed recently.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center mt-5 py-4 text-muted small border-top">
        © 2026 Smart Justice Portal • Academic Demo
      </div>

    </div>
  );
}

export default Home;