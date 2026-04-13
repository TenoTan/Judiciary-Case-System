import React, { useEffect, useState, useContext } from "react";
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

function Lawyers() {
  const { user } = useContext(AuthContext);
  const [lawyers, setLawyers] = useState([]);

  useEffect(() => {
    const fetchLawyers = async () => {
       try {
         const res = await axios.get("http://localhost:5000/api/users/role/Lawyer");
         setLawyers(res.data);
       } catch (err) {
         console.error(err);
       }
    };
    fetchLawyers();
  }, []);

  return (
    <div className="container app-container mt-5">
      <h2 className="mb-4">Lawyer Directory</h2>
      <div className="row">
        {lawyers.length === 0 ? <p className="text-muted">No lawyers registered.</p> : lawyers.map(l => (
          <div className="col-md-4 mb-4" key={l._id}>
            <div className="card shadow-sm h-100 border-0 p-4">
              <h5 className="fw-bold">{l.name}</h5>
              <span className="badge badge-soft-success px-3 py-2 w-50 max-w-content rounded-pill mb-3">Licensed Lawyer</span>
              <p className="small text-muted border-top pt-3">{l.email}</p>
              {user && user.role === 'Public' && (
                <button 
                  className="btn btn-primary btn-sm mt-auto"
                  onClick={async () => {
                    try {
                      const token = localStorage.getItem('token');
                      await axios.post('http://localhost:5000/api/consultations', 
                        { lawyerId: l._id, message: "Requesting a legal consultation." },
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      alert("Consultation requested successfully!");
                    } catch (err) {
                      console.error(err);
                      alert("Failed to request consultation.");
                    }
                  }}
                >
                  Request Consultation
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Lawyers;