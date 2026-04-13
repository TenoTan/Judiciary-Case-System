import React from 'react';
import { useNavigate } from 'react-router-dom';
import MomentumBadge from './MomentumBadge';

const CaseCard = ({ caseItem }) => {
  const navigate = useNavigate();

  const getStatusColor = (status) => {
    switch(status) {
      case 'Closed': return 'bg-secondary';
      case 'Filed': return 'bg-info';
      case 'In Progress': return 'bg-primary';
      case 'Hearing': return 'bg-warning text-dark';
      case 'Evidence': return 'bg-danger';
      default: return 'bg-earth';
    }
  };

  return (
    <div className="card case-card p-3 mb-3" onClick={() => navigate(`/case/${caseItem._id}`)}>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className={`badge ${getStatusColor(caseItem.status)}`}>{caseItem.status}</span>
        <MomentumBadge lastActivityDate={caseItem.lastActivityDate} />
      </div>
      <h5 className="card-title fw-bold text-earth mb-1">{caseItem.title}</h5>
      <p className="text-muted-custom small mb-3">{caseItem.caseType}</p>
      <p className="card-text text-truncate">{caseItem.description}</p>
      
      <div className="mt-3 pt-3 border-top small text-muted-custom d-flex justify-content-between">
        <span>Assigned: {caseItem.assignedLawyer ? caseItem.assignedLawyer.name : 'Pending'}</span>
        <span>Filed via: {caseItem.filedBy ? caseItem.filedBy.name : 'Unknown'}</span>
      </div>
    </div>
  );
};

export default CaseCard;
