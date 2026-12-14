import React, { useState } from 'react';
import { Sparkles, Mail, Lock, User, AlertCircle, CheckCircle, ArrowRight, X, Info } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../supabaseClient';

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    // If Supabase credentials haven't been pasted yet, offer mock authentication
    if (!isSupabaseConfigured) {
      setTimeout(() => {
        setLoading(false);
        const demoUser = {
          id: 'demo_' + Date.now(),
          email: email || 'analyst@autobi.ai',
          user_metadata: {
            full_name: fullName || (isSignUp ? 'New Analyst' : 'Active Analyst')
          }
        };
        onAuthSuccess(demoUser);
        onClose();
      }, 600);
      return;
    }

    try {
      if (isSignUp) {
        // Sign Up with Supabase
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              full_name: fullName.trim()
            }
          }
        });

        if (error) throw error;

        if (data.session) {
          onAuthSuccess(data.user);
          onClose();
        } else {
          setSuccessMessage('Account created! Please check your email to verify your address, or sign in.');
        }
      } else {
        // Sign In with Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password
        });

        if (error) throw error;

        if (data?.user) {
          onAuthSuccess(data.user);
          onClose();
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    const demoUser = {
      id: 'demo_user_1',
      email: 'amaan.analyst@autobi.space',
      user_metadata: {
        full_name: 'Amaan'
      }
    };
    onAuthSuccess(demoUser);
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog" style={{ maxWidth: 440 }}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title">
            <div className="brand-icon" style={{ width: 26, height: 26 }}>
              <Sparkles size={16} />
            </div>
            <span>{isSignUp ? 'Create AutoBI Account' : 'Sign in to AutoBI'}</span>
          </div>
          <button className="icon-btn" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Auth Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '0 24px',
          gap: 20
        }}>
          <button
            type="button"
            style={{
              padding: '12px 4px',
              fontSize: '0.88rem',
              fontWeight: 600,
              color: !isSignUp ? 'var(--primary-blue)' : 'var(--text-muted)',
              borderBottom: !isSignUp ? '2px solid var(--primary-blue)' : '2px solid transparent',
              borderRadius: 0
            }}
            onClick={() => { setIsSignUp(false); setErrorMessage(''); setSuccessMessage(''); }}
          >
            Sign In
          </button>
          <button
            type="button"
            style={{
              padding: '12px 4px',
              fontSize: '0.88rem',
              fontWeight: 600,
              color: isSignUp ? 'var(--primary-blue)' : 'var(--text-muted)',
              borderBottom: isSignUp ? '2px solid var(--primary-blue)' : '2px solid transparent',
              borderRadius: 0
            }}
            onClick={() => { setIsSignUp(true); setErrorMessage(''); setSuccessMessage(''); }}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ gap: 16 }}>
            {/* Supabase Notice if not configured */}
            {!isSupabaseConfigured && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(66, 133, 244, 0.08)',
                border: '1px solid rgba(66, 133, 244, 0.2)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)'
              }}>
                <Info size={16} style={{ color: 'var(--primary-blue)', flexShrink: 0, marginTop: 2 }} />
                <span>
                  Supabase keys are currently in setup mode in <code>.env</code>. You can submit to test locally or click below to continue instantly.
                </span>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(217, 101, 112, 0.1)',
                border: '1px solid rgba(217, 101, 112, 0.3)',
                fontSize: '0.82rem',
                color: 'var(--primary-rose)'
              }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                fontSize: '0.82rem',
                color: 'var(--accent-emerald)'
              }}>
                <CheckCircle size={16} style={{ flexShrink: 0 }} />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Full Name for Signup */}
            {isSignUp && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Amaan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required={isSignUp}
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="analyst@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
              {isSignUp && (
                <span className="form-help">Must be at least 6 characters</span>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ fontSize: '0.78rem' }}
              onClick={handleDemoSignIn}
            >
              Continue as Demo
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
