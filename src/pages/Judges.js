import React, { useEffect, useState } from "react";
import axios from 'axios';

function Judges() {
  const [judges, setJudges] = useState([]);

  useEffect(() => {
    const fetchJudges = async () => {
       try {
         const res = await axios.get("http://localhost:5000/api/users/role/Judge");
         setJudges(res.data);
       } catch (err) {
         console.error(err);
       }
    };
    fetchJudges();
  }, []);

  return (
    <div className="container app-container mt-5">
      <h2 className="mb-4">Judges Directory</h2>
      <div className="row">
        {judges.length === 0 ? <p className="text-muted">No judges registered.</p> : judges.map(j => (
          <div className="col-md-4 mb-4" key={j._id}>
            <div className="card shadow-sm h-100 border-0 p-4">
              <h5 className="fw-bold">{j.name}</h5>
              <span className="badge badge-soft-primary px-3 py-2 w-50 max-w-content rounded-pill mb-3">Honorable Judge</span>
              <p className="small text-muted border-top pt-3">{j.email}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Judges;
