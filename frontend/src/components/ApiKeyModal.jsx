import React, { useState } from 'react';
import { Key, ShieldCheck, ExternalLink, Sparkles, X } from 'lucide-react';

export default function ApiKeyModal({ isOpen, onClose, onSave, onOpenSettings }) {
  const [keyInput, setKeyInput] = useState('');
  const [provider, setProvider] = useState('gemini');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    onSave(provider, keyInput.trim());
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog">
        <div className="modal-header">
          <div className="modal-title">
            <div className="brand-icon" style={{ width: 26, height: 26 }}>
              <Sparkles size={16} />
            </div>
            <span>Configure AI API Key</span>
          </div>
          <button className="icon-btn" onClick={onClose} title="Dismiss">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Welcome to <strong>AutoBI</strong>! To query your spreadsheets and generate dynamic charts with LLMs, please provide your API key.
            </p>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(66, 133, 244, 0.08)',
              border: '1px solid rgba(66, 133, 244, 0.2)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)'
            }}>
              <ShieldCheck size={20} style={{ color: 'var(--primary-blue)', flexShrink: 0 }} />
              <span>
                Your key is stored <strong>locally in your browser</strong>. It is never exposed or sent to public servers.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Select AI Provider</label>
              <select
                className="form-input"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              >
                <option value="gemini">Google Gemini (Recommended: Gemini 3.8 / 1.5 Flash)</option>
                <option value="groq">Groq (High-speed Llama 3)</option>
                <option value="openrouter">OpenRouter (Multi-model gateway)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                {provider === 'gemini' ? 'Google Gemini API Key' : provider === 'groq' ? 'Groq API Key' : 'OpenRouter API Key'}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  placeholder={provider === 'gemini' ? 'AIzaSy...' : 'gsk_...'}
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <span className="form-help">
                Need a free key? Get one from{' '}
                {provider === 'gemini' && (
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--primary-blue)', textDecoration: 'underline' }}
                  >
                    Google AI Studio <ExternalLink size={12} style={{ display: 'inline' }} />
                  </a>
                )}
                {provider === 'groq' && (
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--primary-blue)', textDecoration: 'underline' }}
                  >
                    Groq Console <ExternalLink size={12} style={{ display: 'inline' }} />
                  </a>
                )}
                {provider === 'openrouter' && (
                  <a
                    href="https://openrouter.ai/keys"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--primary-blue)', textDecoration: 'underline' }}
                  >
                    OpenRouter <ExternalLink size={12} style={{ display: 'inline' }} />
                  </a>
                )}
              </span>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onClose();
                if (onOpenSettings) onOpenSettings();
              }}
            >
              Open Full Settings
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={!keyInput.trim()}
            >
              Save Key & Begin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
