import React from 'react';

const ProfileCard = ({ user, onEdit, onDelete }) => {
  return (
    <div className="profile-card">
      <div className="profile-avatar">
        {user.avatar ? (
          <img src={user.avatar} alt={user.name} />
        ) : (
          <div className="avatar-placeholder">{user.name?.charAt(0)}</div>
        )}
      </div>
      <div className="profile-info">
        <h3>{user.name}</h3>
        <p className="profile-role">{user.role}</p>
        <p className="profile-email">{user.email}</p>
      </div>
      <div className="profile-actions">
        {onEdit && <button onClick={onEdit} className="btn-edit">Editar</button>}
        {onDelete && <button onClick={onDelete} className="btn-delete">Excluir</button>}
      </div>
    </div>
  );
};

export default ProfileCard;
