import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import CaseCard from '../components/CaseCard';

const PublicPortal = () => {
  const { user } = useContext(AuthContext);
  const [cases, setCases] = useState([]);

  useEffect(() => {
    const fetchCases = async () => {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/cases', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCases(res.data);
    };
    fetchCases();
  }, []);

  return (
    <div className="d-flex h-100">
      <div className="col-2 p-0 h-100">
        <Sidebar role={user?.role} />
      </div>
      <div className="col-10 p-4 bg-sand-50" style={{ minHeight: 'calc(100vh - 56px)' }}>
        <h3 className="mb-4 text-earth fw-bold">My Cases</h3>
        <div className="row">
          <div className="col-md-8">
            {cases.length === 0 ? <p className="text-muted-custom">You have not filed any cases yet.</p> : 
              cases.map(c => <CaseCard key={c._id} caseItem={c} />)
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicPortal;
