import './ChannelList.css';

function ChannelList({ channels, activeChannel, onSelectChannel, onCreateChannel }) {
    return (
        <div className="channel-list-container">
            <div className="channel-list-header">
                <h3>Channels</h3>
                <button onClick={onCreateChannel} className="btn-create" title="Create Channel">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                </button>
            </div>

            <div className="channel-list">
                {channels.length === 0 ? (
                    <div className="channel-empty">
                        <p>No channels yet</p>
                        <button onClick={onCreateChannel} className="btn btn-secondary btn-sm">
                            Create First Channel
                        </button>
                    </div>
                ) : (
                    channels.map((channel) => (
                        <div
                            key={channel._id}
                            className={`channel-item ${activeChannel?._id === channel._id ? 'active' : ''}`}
                            onClick={() => onSelectChannel(channel)}
                        >
                            <span className="channel-hash">#</span>
                            <div className="channel-info-wrapper">
                                <span className="channel-item-name">{channel.name}</span>
                                <span className="channel-member-count" title={`${channel.members?.length || 0} members`}>
                                    👥 {channel.members?.length || 0}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default ChannelList;
