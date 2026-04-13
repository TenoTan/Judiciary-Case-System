import React from 'react';

const MomentumBadge = ({ lastActivityDate }) => {
  const calculateMomentum = (date) => {
    if (!date) return { status: 'Unknown', bgClass: 'momentum-stalled' };
    const diffTime = Math.abs(new Date() - new Date(date));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

    if (diffDays <= 2) return { status: 'Active', bgClass: 'momentum-active' };
    if (diffDays <= 7) return { status: 'Moderate', bgClass: 'momentum-moderate' };
    return { status: 'Stalled', bgClass: 'momentum-stalled' };
  };

  const { status, bgClass } = calculateMomentum(lastActivityDate);

  return (
    <span className={`d-inline-block ${bgClass}`} title="Case Momentum Indicator">
       {status}
    </span>
  );
};

export default MomentumBadge;
