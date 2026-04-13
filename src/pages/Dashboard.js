import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import CaseCard from '../components/CaseCard';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [cases, setCases] = useState([]);
  const [allCases, setAllCases] = useState([]);
  const [activeTab, setActiveTab] = useState('assigned');

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        
        const res = await axios.get('http://localhost:5000/api/cases', { headers });
        setCases(res.data);

        // Fetch global cases for Lawyer/Judge
        if (user.role !== 'Public') {
           const allRes = await axios.get('http://localhost:5000/api/cases/all', { headers });
           setAllCases(allRes.data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchCases();
  }, [user]);

  const displayedCases = activeTab === 'assigned' ? cases : allCases;

  return (
    <div className="d-flex h-100 bg-sand-50" style={{ minHeight: 'calc(100vh - 70px)' }}>
      <div className="col-2 p-0 h-100 bg-white border-end">
        <Sidebar role={user?.role} />
      </div>
      
      <div className="col-10 p-5 position-relative">
        
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Overview Dashboard</h2>
            <p className="text-muted">Welcome back, {user?.name}.</p>
          </div>
          {user?.role === 'Public' && (
             <Link to="/file-case" className="btn btn-primary px-4 py-2 shadow-sm">+ File a New Case</Link>
          )}
        </div>

        {user?.role !== 'Public' && (
           <ul className="nav nav-tabs mb-4">
              <li className="nav-item cursor-pointer" onClick={() => setActiveTab('assigned')}>
                 <span className={`nav-link fw-medium ${activeTab === 'assigned' ? 'active shadow-sm bg-white' : 'text-muted'}`} style={{cursor: 'pointer'}}>My Assigned Actions</span>
              </li>
              <li className="nav-item cursor-pointer" onClick={() => setActiveTab('all')}>
                 <span className={`nav-link fw-medium ${activeTab === 'all' ? 'active shadow-sm bg-white' : 'text-muted'}`} style={{cursor: 'pointer'}}>Global System Cases</span>
              </li>
           </ul>
        )}

        <div className="row g-4">
          {displayedCases.length === 0 ? (
            <div className="col-12 py-5 text-center bg-white border rounded">
              <span className="fs-1">⚖️</span>
              <h5 className="mt-3 fw-bold text-muted">No cases active.</h5>
            </div>
          ) : (
            displayedCases.map(c => <CaseCard key={c._id} caseItem={c} />)
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
