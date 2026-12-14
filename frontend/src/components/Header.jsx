import React from 'react';
import { Sparkles, Sun, Moon, Settings, Menu, BarChart2 } from 'lucide-react';

export default function Header({
  theme,
  onToggleTheme,
  apiCallsRemaining,
  onOpenSettings,
  onToggleSidebar,
  activeChatTitle,
  user,
  onOpenAuth,
  onSignOut,
  onToggleCanvas,
  isCanvasOpen,
  hasActiveChart
}) {
  const isDepleted = apiCallsRemaining <= 0;
  const isLow = apiCallsRemaining <= 10 && !isDepleted;

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Guest';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="icon-btn" onClick={onToggleSidebar} title="Toggle Sidebar">
          <Menu size={18} />
        </button>
        <div className="sidebar-brand" style={{ gap: 8 }}>
          <div className="brand-icon">
            <Sparkles size={16} />
          </div>
          <span>Auto<span className="gradient-text">BI</span></span>
        </div>
        {activeChatTitle && (
          <span style={{
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            marginLeft: 8,
            maxWidth: '300px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            / {activeChatTitle}
          </span>
        )}
      </div>

      <div className="header-right">
        {/* Canvas View Toggle Button */}
        {hasActiveChart && (
          <button
            className={`btn-secondary ${isCanvasOpen ? 'active' : ''}`}
            onClick={onToggleCanvas}
            title={isCanvasOpen ? "Hide Canvas" : "Show Canvas"}
            style={{
              fontSize: '0.78rem',
              padding: '5px 10px',
              gap: 6,
              borderRadius: 'var(--radius-pill)',
              border: isCanvasOpen ? '1px solid var(--primary-purple)' : '1px solid var(--border-subtle)',
              color: isCanvasOpen ? 'var(--primary-purple)' : 'var(--text-secondary)'
            }}
          >
            <BarChart2 size={14} />
            <span>Canvas</span>
          </button>
        )}

        {/* Calls Quota Counter */}
        <div
          className="quota-pill"
          title={`You have ${apiCallsRemaining} out of 50 API calls remaining today`}
          onClick={onOpenSettings}
          style={{ cursor: 'pointer' }}
        >
          <div className={`quota-indicator ${isDepleted ? 'depleted' : isLow ? 'low' : ''}`} />
          <span>Calls: <strong>{apiCallsRemaining}</strong>/50</span>
        </div>

        {/* Theme Toggle */}
        <button
          className="icon-btn"
          onClick={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Settings Button */}
        <button className="icon-btn" onClick={onOpenSettings} title="Settings">
          <Settings size={18} />
        </button>

        {/* User Profile or Sign In */}
        {user ? (
          <div
            className="avatar"
            title={`${displayName} (${user.email || 'Logged in'})`}
            onClick={onOpenSettings}
            style={{ cursor: 'pointer' }}
          >
            {initial}
          </div>
        ) : (
          <button
            className="btn-primary"
            style={{ fontSize: '0.78rem', padding: '6px 12px' }}
            onClick={onOpenAuth}
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
