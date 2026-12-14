import React, { useState, useEffect } from 'react';
import { Settings, Key, Moon, Sun, RefreshCw, Trash2, X, Check, Eye, EyeOff, LogOut } from 'lucide-react';

export default function SettingsModal({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
  apiKey,
  provider,
  onSaveApiKey,
  selectedModel,
  onSelectModel,
  apiCallsRemaining,
  onResetQuota,
  onClearAllChats,
  user,
  onSignOut
}) {
  const [showKey, setShowKey] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey || '');
  const [tempProvider, setTempProvider] = useState(provider || 'gemini');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTempKey(apiKey || '');
      setTempProvider(provider || 'gemini');
    }
  }, [isOpen, apiKey, provider]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveApiKey(tempProvider, tempKey.trim());
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog">
        <div className="modal-header">
          <div className="modal-title">
            <Settings size={20} style={{ color: 'var(--primary-blue)' }} />
            <span>Settings & Preferences</span>
          </div>
          <button className="icon-btn" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Appearance Section */}
          <div className="form-group">
            <label className="form-label">Appearance & Theme</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className={`btn-secondary ${theme === 'dark' ? 'active' : ''}`}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  border: theme === 'dark' ? '2px solid var(--primary-blue)' : '1px solid var(--border-subtle)'
                }}
                onClick={() => onToggleTheme('dark')}
              >
                <Moon size={16} />
                <span>Dark Mode</span>
              </button>
              <button
                type="button"
                className={`btn-secondary ${theme === 'light' ? 'active' : ''}`}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  border: theme === 'light' ? '2px solid var(--primary-blue)' : '1px solid var(--border-subtle)'
                }}
                onClick={() => onToggleTheme('light')}
              >
                <Sun size={16} />
                <span>Light Mode</span>
              </button>
            </div>
          </div>

          {/* Model Selection */}
          <div className="form-group">
            <label className="form-label">Default LLM Engine</label>
            <select
              className="form-input"
              value={selectedModel}
              onChange={(e) => onSelectModel(e.target.value)}
            >
              <option value="gemini-3.8-flash">Gemini 3.8 Flash (Recommended - Fast & Smart)</option>
              <option value="gemini-4-hydrogen">Gemini 4 Hydrogen (Flagship General-Purpose)</option>
              <option value="gemini-4-neon">Gemini 4 Neon (Deep Reasoning)</option>
              <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash-Lite (Ultra-Fast)</option>
            </select>
          </div>

          {/* API Key Configuration */}
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">AI Provider</label>
              <select
                className="form-input"
                value={tempProvider}
                onChange={(e) => setTempProvider(e.target.value)}
              >
                <option value="gemini">Google Gemini</option>
                <option value="groq">Groq Console</option>
                <option value="openrouter">OpenRouter</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">API Key</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <input
                    type={showKey ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Enter API Key..."
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                  />
                  <button
                    type="button"
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)'
                    }}
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <button type="submit" className="btn-primary" style={{ flexShrink: 0 }}>
                  {savedSuccess ? <Check size={16} /> : 'Save Key'}
                </button>
              </div>
            </div>
          </form>

          {/* Daily Calls Quota Tracker */}
          <div className="form-group" style={{
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-app)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Daily API Calls Quota</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {apiCallsRemaining} / 50 calls remaining today
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: '0.75rem', padding: '6px 10px', gap: 6 }}
              onClick={onResetQuota}
              title="Reset quota counter for testing"
            >
              <RefreshCw size={12} />
              <span>Reset to 50</span>
            </button>
          </div>

          {/* Reset All Data */}
          <div className="form-group" style={{
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(217, 101, 112, 0.06)',
            border: '1px solid rgba(217, 101, 112, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-rose)' }}>Clear History & Chats</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Remove all conversations and cached datasets
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{
                fontSize: '0.75rem',
                padding: '6px 10px',
                color: 'var(--primary-rose)',
                borderColor: 'rgba(217, 101, 112, 0.3)'
              }}
              onClick={() => {
                if (window.confirm('Are you sure you want to clear all chat conversations?')) {
                  onClearAllChats();
                }
              }}
            >
              <Trash2 size={12} style={{ marginRight: 4 }} />
              Clear
            </button>
          </div>
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {user && onSignOut ? (
            <button
              type="button"
              className="btn-secondary"
              style={{
                color: 'var(--primary-rose)',
                borderColor: 'rgba(217, 101, 112, 0.35)',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
              onClick={() => {
                onSignOut();
                onClose();
              }}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          ) : <div />}
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
