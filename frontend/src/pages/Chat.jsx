import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, channelAPI, messageAPI } from '../services/api';
import { socketService } from '../services/socket';
import ChannelList from '../components/ChannelList';
import MessageList from '../components/MessageList';
import OnlineUsers from '../components/OnlineUsers';
import { useToast } from '../components/Toast';
import './Chat.css';

function Chat({ setIsAuthenticated }) {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [user, setUser] = useState(null);
    const [channels, setChannels] = useState([]);
    const [activeChannel, setActiveChannel] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [showCreateChannel, setShowCreateChannel] = useState(false);
    const [newChannelName, setNewChannelName] = useState('');
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        const currentUser = authAPI.getUser();
        setUser(currentUser);

        // Welcome message if just logged in/signed up
        const justLoggedIn = localStorage.getItem('justLoggedIn');
        if (justLoggedIn) {
            addToast(`Welcome back, ${currentUser.username}!`, 'success');
            localStorage.removeItem('justLoggedIn');
        }

        // Connect to socket
        socketService.connect();

        // Emit user online event
        socketService.emit('user_online', currentUser.id);

        // Listen for online users updates
        socketService.on('online_users', (users) => {
            setOnlineUsers(users);
        });

        // Load channels
        loadChannels();

        return () => {
            socketService.disconnect();
        };
    }, []);

    useEffect(() => {
        if (activeChannel) {
            loadMessages(activeChannel._id, 1);
            socketService.emit('join_channel', activeChannel._id);

            // Listen for new messages
            const handleNewMessage = (message) => {
                if (message.channelId === activeChannel._id) {
                    setMessages((prev) => [...prev, message]);
                    setTimeout(scrollToBottom, 100);
                }
            };

            socketService.on('new_message', handleNewMessage);

            return () => {
                socketService.off('new_message', handleNewMessage);
                socketService.emit('leave_channel', activeChannel._id);
            };
        }
    }, [activeChannel]);

    const loadChannels = async () => {
        try {
            const data = await channelAPI.getAll();
            setChannels(data);
        } catch (error) {
            console.error('Failed to load channels:', error);
            addToast('Failed to load channels', 'error');
        }
    };

    const loadMessages = async (channelId, page = 1) => {
        try {
            const data = await messageAPI.getByChannel(channelId, page);

            if (page === 1) {
                setMessages(data.messages);
                setCurrentPage(1);
                setTimeout(scrollToBottom, 100);
            } else {
                setMessages((prev) => [...data.messages, ...prev]);
            }

            setHasMore(data.pagination.page < data.pagination.totalPages);
        } catch (error) {
            console.error('Failed to load messages:', error);
            addToast('Failed to load messages', 'error');
        }
    };

    const loadMoreMessages = async () => {
        if (!loadingMore && hasMore && activeChannel) {
            setLoadingMore(true);
            await loadMessages(activeChannel._id, currentPage + 1);
            setCurrentPage((prev) => prev + 1);
            setLoadingMore(false);
        }
    };

    const handleCreateChannel = async (e) => {
        e.preventDefault();
        if (!newChannelName.trim()) return;

        try {
            const newChannel = await channelAPI.create({ name: newChannelName.trim() });
            setChannels([...channels, newChannel]);
            setNewChannelName('');
            setShowCreateChannel(false);
            setActiveChannel(newChannel);
            addToast(`Channel #${newChannel.name} created!`, 'success');
        } catch (error) {
            addToast(error.message, 'error');
        }
    };

    const handleJoinChannel = async () => {
        if (!activeChannel) return;
        try {
            await channelAPI.join(activeChannel._id);
            // Update local channel state
            const updatedChannels = channels.map(c => {
                if (c._id === activeChannel._id) {
                    return { ...c, members: [...(c.members || []), user.id] };
                }
                return c;
            });
            setChannels(updatedChannels);
            setActiveChannel({ ...activeChannel, members: [...(activeChannel.members || []), user.id] });
            addToast(`Joined #${activeChannel.name}`, 'success');
        } catch (error) {
            addToast(error.message, 'error');
        }
    };

    const handleLeaveChannel = async () => {
        if (!activeChannel) return;
        try {
            await channelAPI.leave(activeChannel._id);
            // Update local channel state
            const updatedChannels = channels.map(c => {
                if (c._id === activeChannel._id) {
                    return { ...c, members: (c.members || []).filter(id => id !== user.id) };
                }
                return c;
            });
            setChannels(updatedChannels);
            setActiveChannel(null); // Deselect channel after leaving
            addToast(`Left #${activeChannel.name}`, 'info');
        } catch (error) {
            addToast(error.message, 'error');
        }
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!messageInput.trim() || !activeChannel) return;

        // Check if user is member
        const isMember = activeChannel.members?.includes(user?.id);
        if (!isMember) {
            addToast('You must join the channel to send messages', 'error');
            return;
        }

        const messageData = {
            content: messageInput,
            sender: {
                id: user.id,
                username: user.username,
            },
            channelId: activeChannel._id,
        };

        socketService.emit('send_message', messageData);
        setMessageInput('');
    };

    const handleLogout = () => {
        authAPI.logout();
        setIsAuthenticated(false);
        navigate('/login');
        // We can't use toast here easily because we navigate away and unmount
        // But we can set a flag for the login page if we wanted, or just rely on the login page clearing it
        // Actually, since ToastProvider is at App level, it might persist if we don't unmount App.
        // But we are navigating. Let's try to add toast before navigating?
        // The ToastProvider is inside App, so it should be fine as long as App doesn't unmount.
        // Wait, navigate unmounts Chat, but not App.
        // However, we are passing setIsAuthenticated which triggers a re-render of App routes.
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const isMember = activeChannel?.members?.includes(user?.id);

    return (
        <div className="chat-container">
            {/* Sidebar */}
            <aside className="chat-sidebar">
                <div className="sidebar-header">
                    <h2 className="sidebar-title text-gradient">TeamChat</h2>
                    <button onClick={handleLogout} className="btn-logout" title="Logout">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                    </button>
                </div>

                <div className="user-info">
                    <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
                    <div className="user-details">
                        <div className="user-name">{user?.username}</div>
                        <div className="user-status">
                            <span className="badge-online"></span>
                            Online
                        </div>
                    </div>
                </div>

                <ChannelList
                    channels={channels}
                    activeChannel={activeChannel}
                    onSelectChannel={setActiveChannel}
                    onCreateChannel={() => setShowCreateChannel(true)}
                />

                <OnlineUsers onlineUsers={onlineUsers} currentUserId={user?.id} />
            </aside>

            {/* Main Chat Area */}
            <main className="chat-main">
                {activeChannel ? (
                    <>
                        <div className="chat-header">
                            <div className="chat-header-info">
                                <h2 className="channel-name">#{activeChannel.name}</h2>
                                <div className="channel-meta">
                                    {activeChannel.description && (
                                        <span className="channel-description">{activeChannel.description}</span>
                                    )}
                                    <span className="channel-members-count">
                                        👥 {activeChannel.members?.length || 0} members
                                    </span>
                                </div>
                            </div>
                            <div className="chat-header-actions">
                                {isMember ? (
                                    <button onClick={handleLeaveChannel} className="btn btn-secondary btn-sm">
                                        Leave
                                    </button>
                                ) : (
                                    <button onClick={handleJoinChannel} className="btn btn-primary btn-sm">
                                        Join Channel
                                    </button>
                                )}
                            </div>
                        </div>

                        <MessageList
                            messages={messages}
                            currentUserId={user?.id}
                            onLoadMore={loadMoreMessages}
                            hasMore={hasMore}
                            loadingMore={loadingMore}
                        />

                        <div ref={messagesEndRef} />

                        <form onSubmit={handleSendMessage} className="message-input-container">
                            <input
                                type="text"
                                className="input message-input"
                                placeholder={isMember ? `Message #${activeChannel.name}` : `Join #${activeChannel.name} to send a message`}
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                disabled={!isMember}
                            />
                            <button type="submit" className="btn btn-primary btn-send" disabled={!isMember}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <line x1="22" y1="2" x2="11" y2="13" />
                                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                                </svg>
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="chat-empty">
                        <div className="empty-icon">💬</div>
                        <h3>Select a channel to start chatting</h3>
                        <p>Choose a channel from the sidebar or create a new one</p>
                    </div>
                )}
            </main>

            {/* Create Channel Modal */}
            {showCreateChannel && (
                <div className="modal-overlay" onClick={() => setShowCreateChannel(false)}>
                    <div className="modal card-glass" onClick={(e) => e.stopPropagation()}>
                        <h3 className="modal-title">Create New Channel</h3>
                        <form onSubmit={handleCreateChannel}>
                            <div className="form-group">
                                <label>Channel Name</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="general"
                                    value={newChannelName}
                                    onChange={(e) => setNewChannelName(e.target.value)}
                                    autoFocus
                                    required
                                />
                            </div>
                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setShowCreateChannel(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Chat;
