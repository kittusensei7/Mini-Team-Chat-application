import { format } from 'date-fns';
import './MessageList.css';

function MessageList({ messages, currentUserId, onLoadMore, hasMore, loadingMore }) {
    const formatTime = (timestamp) => {
        try {
            return format(new Date(timestamp), 'h:mm a');
        } catch {
            return '';
        }
    };

    const formatDate = (timestamp) => {
        try {
            const date = new Date(timestamp);
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);

            if (date.toDateString() === today.toDateString()) {
                return 'Today';
            } else if (date.toDateString() === yesterday.toDateString()) {
                return 'Yesterday';
            } else {
                return format(date, 'MMM d, yyyy');
            }
        } catch {
            return '';
        }
    };

    const groupMessagesByDate = (messages) => {
        const groups = {};
        messages.forEach((msg) => {
            const date = formatDate(msg.timestamp);
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(msg);
        });
        return groups;
    };

    const messageGroups = groupMessagesByDate(messages);

    return (
        <div className="message-list">
            {hasMore && (
                <div className="load-more-container">
                    <button
                        onClick={onLoadMore}
                        disabled={loadingMore}
                        className="btn btn-secondary btn-sm"
                    >
                        {loadingMore ? 'Loading...' : 'Load More Messages'}
                    </button>
                </div>
            )}

            {Object.entries(messageGroups).map(([date, msgs]) => (
                <div key={date}>
                    <div className="date-divider">
                        <span>{date}</span>
                    </div>
                    {msgs.map((message) => (
                        <div
                            key={message._id}
                            className={`message ${message.sender.id === currentUserId ? 'own-message' : ''}`}
                        >
                            <div className="message-avatar">
                                {message.sender.username[0].toUpperCase()}
                            </div>
                            <div className="message-content">
                                <div className="message-header">
                                    <span className="message-author">{message.sender.username}</span>
                                    <span className="message-time">{formatTime(message.timestamp)}</span>
                                </div>
                                <div className="message-text">{message.content}</div>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

export default MessageList;
