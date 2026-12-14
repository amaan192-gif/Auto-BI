import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Paperclip,
  ArrowUp,
  X,
  BarChart2,
  TrendingUp,
  ChevronDown,
  PieChart,
  Table,
  CheckCircle2,
  Maximize2
} from 'lucide-react';

export default function ChatArea({
  activeChat,
  onSendMessage,
  onAttachFile,
  onOpenCanvas,
  selectedModel,
  onSelectModel,
  isSending
}) {
  const [inputText, setInputText] = useState('');
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const messages = activeChat?.messages || [];
  const dataset = activeChat?.attachedDataset;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || isSending) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onAttachFile(e.target.files[0]);
    }
  };

  const defaultPromptSuggestions = [
    {
      title: 'Sales & Revenue Analysis',
      query: 'Show me total sales broken down by product category with a bar chart'
    },
    {
      title: 'Top Performers',
      query: 'What are the top 3 highest profit items in this dataset?'
    },
    {
      title: 'Regional Trends',
      query: 'Compare performance across regions and highlight key growth opportunities'
    }
  ];

  return (
    <div className="chat-workspace">
      {/* Scrollable Message List */}
      <div className="chat-messages-container">
        {messages.length === 0 ? (
          <div className="chat-welcome-state">
            <div className="welcome-badge">
              <Sparkles size={14} />
              <span>AutoBI Workspace Active</span>
            </div>

            <h2 className="welcome-title">
              Hello, <span className="gradient-text">Analyst</span>
            </h2>

            <p style={{ color: 'var(--text-secondary)', maxWidth: 520, fontSize: '0.95rem' }}>
              {dataset ? (
                <span>
                  Attached to dataset: <strong>{dataset.fileName}</strong> ({dataset.rowCount || dataset.data?.length || 0} records).
                  Ask any analytical question or click a suggestion below.
                </span>
              ) : (
                'Attach an Excel, CSV, or JSON spreadsheet below to start visual intelligence.'
              )}
            </p>

            {/* Suggestions */}
            <div className="welcome-prompt-cards">
              {defaultPromptSuggestions.map((item, idx) => (
                <div
                  key={idx}
                  className="prompt-card"
                  onClick={() => onSendMessage(item.query)}
                >
                  <BarChart2 size={18} className="prompt-card-icon" />
                  <span className="prompt-card-title">{item.title}</span>
                  <span className="prompt-card-query">"{item.query}"</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`message-row ${msg.role === 'user' ? 'user' : 'ai'}`}
            >
              <div className={`message-avatar ${msg.role === 'user' ? 'user' : 'ai'}`}>
                {msg.role === 'user' ? 'U' : <Sparkles size={18} />}
              </div>

              <div className="message-content-wrapper">
                <div className="message-bubble">
                  {msg.content}

                  {/* If this AI message generated a chart, render the Canvas trigger banner */}
                  {msg.chartData && (
                    <div
                      className="view-canvas-banner"
                      onClick={() => onOpenCanvas(msg.chartData)}
                    >
                      <div className="canvas-banner-left">
                        <BarChart2 size={16} />
                        <span>Interactive Chart: {msg.chartData.title}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--primary-purple)' }}>
                        <span>Open in Canvas</span>
                        <Maximize2 size={14} />
                      </div>
                    </div>
                  )}
                </div>
                <span className="message-time">{msg.timestamp || 'Just now'}</span>
              </div>
            </div>
          ))
        )}

        {isSending && (
          <div className="message-row ai animate-fade-in">
            <div className="message-avatar ai">
              <Sparkles size={18} />
            </div>
            <div className="message-content-wrapper">
              <div className="message-bubble" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="pulse-loader" style={{ width: 16, height: 16, borderWidth: 2 }} />
                <span>Filtering columns & synthesizing data visualization...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Gemini Chat Bar */}
      <div className="chat-bar-container">
        <div className="chat-bar-pill">
          {/* Attached Dataset Chip */}
          {dataset && (
            <div className="chat-attached-dataset-chip">
              <Table size={13} />
              <span>{dataset.fileName}</span>
            </div>
          )}

          <div className="chat-input-row">
            <textarea
              className="chat-textarea"
              placeholder={dataset ? "Ask anything about your data (e.g., 'Compare sales by region in a bar chart')..." : "Ask a question or attach a file first..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
          </div>

          <div className="chat-bar-actions">
            <div className="chat-actions-left">
              {/* Attach File Button */}
              <button
                type="button"
                className="icon-btn"
                title="Attach dataset (.csv, .xlsx, .json)"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip size={18} />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".csv,.xlsx,.xls,.json"
                onChange={handleFileChange}
              />

              {/* Model Selector */}
              <div style={{ position: 'relative' }}>
                <div
                  className="model-selector"
                  onClick={() => setShowModelDropdown(!showModelDropdown)}
                  title="Select AI Model"
                >
                  <div className="model-dot" />
                  <span>
                    {selectedModel.includes('flash')
                      ? 'Gemini Flash'
                      : selectedModel.includes('pro')
                      ? 'Gemini Pro'
                      : 'Llama 3.3'}
                  </span>
                  <ChevronDown size={12} />
                </div>

                {showModelDropdown && (
                  <div
                    className="glass-panel"
                    style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: 0,
                      marginBottom: 8,
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-lg)',
                      padding: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      zIndex: 30,
                      minWidth: 170
                    }}
                  >
                    <button
                      className="type-tab"
                      style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                      onClick={() => {
                        onSelectModel('gemini-3.8-flash');
                        setShowModelDropdown(false);
                      }}
                    >
                      Gemini 3.8 Flash (Fast & Smart)
                    </button>
                    <button
                      className="type-tab"
                      style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                      onClick={() => {
                        onSelectModel('gemini-4-hydrogen');
                        setShowModelDropdown(false);
                      }}
                    >
                      Gemini 4 Hydrogen
                    </button>
                    <button
                      className="type-tab"
                      style={{ textAlign: 'left', justifyContent: 'flex-start' }}
                      onClick={() => {
                        onSelectModel('gemini-3.5-flash-lite');
                        setShowModelDropdown(false);
                      }}
                    >
                      Gemini 3.5 Flash-Lite
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Send Button */}
            <button
              type="button"
              className="send-btn"
              disabled={!inputText.trim() || isSending}
              onClick={handleSend}
              title="Send Message (Enter)"
            >
              <ArrowUp size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
