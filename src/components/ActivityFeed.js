import React from 'react';

const ActivityFeed = ({ activities }) => {
  if (!activities || activities.length === 0) {
    return <div className="text-muted-custom fst-italic">No recent activities available.</div>;
  }

  return (
    <div className="activity-timeline">
      {activities.map((act) => (
        <div key={act._id} className="activity-item">
          <div className="d-flex justify-content-between">
            <span className="fw-bold text-earth">{act.actionType}</span>
            <small className="text-muted-custom">
              {new Date(act.createdAt).toLocaleString()}
            </small>
          </div>
          <p className="mb-1 text-sm">{act.description}</p>
          <small className="text-muted-custom d-block">
            By: {act.userId ? act.userId.name : 'Unknown User'} ({act.userId ? act.userId.role : ''})
          </small>
        </div>
      ))}
    </div>
  );
};

export default ActivityFeed;
