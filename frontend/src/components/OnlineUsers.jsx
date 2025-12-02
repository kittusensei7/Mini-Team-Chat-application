import './OnlineUsers.css';

function OnlineUsers({ onlineUsers, currentUserId }) {
    // Filter out current user from the list
    const otherUsers = onlineUsers.filter(id => id !== currentUserId);

    return (
        <div className="online-users-container">
            <div className="online-users-header">
                <h3>Online</h3>
                <span className="online-count">{otherUsers.length}</span>
            </div>
            <div className="online-users-list">
                {otherUsers.length === 0 ? (
                    <div className="online-empty">
                        <p>No other users online</p>
                    </div>
                ) : (
                    otherUsers.map((userId) => (
                        <div key={userId} className="online-user-item">
                            <span className="badge-online"></span>
                            <span className="online-user-label">User {userId.substring(0, 8)}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default OnlineUsers;
