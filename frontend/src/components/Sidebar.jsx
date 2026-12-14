import React from 'react';
import {
  Plus,
  MessageSquare,
  FileSpreadsheet,
  Database,
  Trash2,
  Settings,
  Sparkles,
  ChevronRight,
  PanelLeftClose,
  PanelLeft
} from 'lucide-react';

export default function Sidebar({
  isOpen,
  onToggleSidebar,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  datasets,
  onSelectDataset,
  onDeleteDataset,
  onOpenSettings,
  user,
  onOpenAuth,
  onSignOut
}) {
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest User';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <aside className={`sidebar ${!isOpen ? 'collapsed' : ''}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        {isOpen ? (
          <div className="sidebar-brand">
            <div className="brand-icon">
              <Sparkles size={16} />
            </div>
            <span>Auto<span className="gradient-text">BI</span></span>
          </div>
        ) : (
          <div className="brand-icon" style={{ margin: '0 auto' }}>
            <Sparkles size={16} />
          </div>
        )}
        <button className="icon-btn" onClick={onToggleSidebar} title={isOpen ? "Collapse Sidebar" : "Expand Sidebar"}>
          {isOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
        </button>
      </div>

      {/* New Chat Button */}
      <div className="new-chat-wrapper">
        <button
          className="new-chat-btn"
          onClick={onNewChat}
          title="Start a New Chat"
        >
          <Plus size={18} />
          {isOpen && <span>New Chat</span>}
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="sidebar-scrollable">
        {/* Uploaded Datasets Section */}
        {isOpen && (
          <div>
            <div className="sidebar-section-title">
              <span>Uploaded Datasets ({datasets.length})</span>
              <FileSpreadsheet size={13} />
            </div>
            <ul className="sidebar-items-list">
              {datasets.length === 0 ? (
                <li style={{ padding: '8px 10px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  No datasets uploaded yet
                </li>
              ) : (
                datasets.map((dataset) => (
                  <li
                    key={dataset.id}
                    className="sidebar-item"
                    onClick={() => onSelectDataset(dataset)}
                    title={`${dataset.fileName} (${dataset.rowCount || 0} rows)`}
                  >
                    <div className="sidebar-item-content">
                      <Database size={15} className="sidebar-item-icon" />
                      <span className="sidebar-item-text">{dataset.fileName}</span>
                    </div>
                    <span className="dataset-badge">
                      {dataset.fileType || 'CSV'}
                    </span>
                    <button
                      className="sidebar-item-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDataset(dataset.id);
                      }}
                      title="Delete Dataset"
                    >
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}

        {/* Chat History Section */}
        {isOpen && (
          <div>
            <div className="sidebar-section-title">
              <span>History</span>
              <MessageSquare size={13} />
            </div>
            <ul className="sidebar-items-list">
              {chats.length === 0 ? (
                <li style={{ padding: '8px 10px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  No previous chats
                </li>
              ) : (
                chats.map((chat) => (
                  <li
                    key={chat.id}
                    className={`sidebar-item ${chat.id === activeChatId ? 'active' : ''}`}
                    onClick={() => onSelectChat(chat.id)}
                  >
                    <div className="sidebar-item-content">
                      <MessageSquare size={15} className="sidebar-item-icon" />
                      <span className="sidebar-item-text">{chat.title}</span>
                    </div>
                    <button
                      className="sidebar-item-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      title="Delete Chat"
                    >
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        {isOpen && (
          user ? (
            <div className="user-profile-row" style={{ cursor: 'pointer' }} onClick={onOpenSettings} title="Open Settings">
              <div className="avatar">{initial}</div>
              <div className="user-info">
                <span className="user-name">{displayName}</span>
                <span className="user-subtext">{user.email || 'Free Tier (50 calls/day)'}</span>
              </div>
            </div>
          ) : (
            <button
              className="new-chat-btn"
              style={{ justifyContent: 'center', borderColor: 'var(--primary-blue)', marginBottom: 4 }}
              onClick={onOpenAuth}
            >
              Sign In / Sign Up
            </button>
          )
        )}

        <button className="footer-action-btn" onClick={onOpenSettings} title="Settings">
          <Settings size={16} />
          {isOpen && <span>Settings</span>}
        </button>
      </div>
    </aside>
  );
}
