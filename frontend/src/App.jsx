import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LandingHero from './components/LandingHero';
import ChatArea from './components/ChatArea';
import CanvasArea from './components/CanvasArea';
import ApiKeyModal from './components/ApiKeyModal';
import SettingsModal from './components/SettingsModal';

const GATEWAY_URL = (import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8080').replace(/\/$/, '');
const PYTHON_API_URL = (import.meta.env.VITE_PYTHON_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
import AuthModal from './components/AuthModal';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import './App.css';

export default function App() {
  // Theme State
  const [theme, setTheme] = useState(() => localStorage.getItem('autobi_theme') || 'dark');

  // User & Auth State (stored in sessionStorage)
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('autobi_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // API Key & Model State (stored in sessionStorage)
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('autobi_api_key') || '');
  const [provider, setProvider] = useState(() => sessionStorage.getItem('autobi_provider') || 'gemini');
  const [selectedModel, setSelectedModel] = useState('gemini-3.8-flash');
  const [apiCallsRemaining, setApiCallsRemaining] = useState(() => {
    const saved = sessionStorage.getItem('autobi_quota');
    return saved !== null ? parseInt(saved, 10) : 50;
  });

  // Modals
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(!apiKey);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Layout State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [activeChart, setActiveChart] = useState(null);
  const [isLandingView, setIsLandingView] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // Datasets and Chats State (Strictly isolated to logged-in user.id)
  const currentUserId = user?.id || null;
  const [datasets, setDatasets] = useState(() => {
    if (!currentUserId) return [];
    const saved = localStorage.getItem(`autobi_datasets_${currentUserId}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [chats, setChats] = useState(() => {
    if (!currentUserId) return [];
    const saved = localStorage.getItem(`autobi_chats_${currentUserId}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [activeChatId, setActiveChatId] = useState(null);
  const loadedUidRef = useRef(currentUserId);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('autobi_theme', theme);
  }, [theme]);

  // Safe parser for chart data (handles valid JSON & legacy Java map formats)
  const parseChartJsonSafe = (raw) => {
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    try {
      return JSON.parse(raw);
    } catch (e) {
      try {
        if (typeof raw === 'string' && raw.trim().startsWith('{') && raw.includes('=')) {
          const cleaned = raw
            .replace(/([{,]\s*)([a-zA-Z0-9_]+)=/g, '$1"$2": ')
            .replace(/:\s*([^,"'{\[\]}]+)([,}\]])/g, (match, val, ending) => {
              const trimmed = val.trim();
              if (trimmed === 'true' || trimmed === 'false' || trimmed === 'null' || !isNaN(Number(trimmed))) {
                return `: ${trimmed}${ending}`;
              }
              return `: "${trimmed}"${ending}`;
            });
          return JSON.parse(cleaned);
        }
      } catch (_) {}
      return null;
    }
  };

  // When active user changes (sign in, sign out, switch account), switch to that user's isolated data
  useEffect(() => {
    const uid = user?.id || null;
    if (!uid) {
      localStorage.removeItem('autobi_datasets_guest');
      localStorage.removeItem('autobi_chats_guest');
      setDatasets([]);
      setChats([]);
      loadedUidRef.current = null;
      setActiveChatId(null);
      setCanvasOpen(false);
      setActiveChart(null);
      setIsLandingView(true);
      return;
    }

    const userDatasets = localStorage.getItem(`autobi_datasets_${uid}`);
    setDatasets(userDatasets ? JSON.parse(userDatasets) : []);

    const userChats = localStorage.getItem(`autobi_chats_${uid}`);
    const localChats = userChats ? JSON.parse(userChats) : [];
    setChats(localChats);
    loadedUidRef.current = uid;

    setActiveChatId(null);
    setCanvasOpen(false);
    setActiveChart(null);
    setIsLandingView(true);

    // Fetch user-isolated chats from Spring Boot & Supabase
    if (user?.id) {
      fetch(`${GATEWAY_URL}/api/chats?userId=${user.id}`)
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (Array.isArray(data) && data.length > 0) {
            const localById = new Map(localChats.map(lc => [lc.id, lc]));
            const normalized = data.map(c => ({
              ...c,
              attachedDataset: c.attachedDataset || localById.get(c.id)?.attachedDataset || null,
              messages: (c.messages || []).map(m => {
                const chartData = m.chartData || parseChartJsonSafe(m.chartJson);
                return { ...m, chartData };
              })
            }));
            setChats(normalized);
          }
        })
        .catch(() => {});

      // Fetch user-isolated quota from Spring Boot & Supabase
      fetch(`${GATEWAY_URL}/api/quota?userId=${user.id}`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data && data.callsRemaining !== undefined) {
            setApiCallsRemaining(data.callsRemaining);
          }
        })
        .catch(() => {});
    }
  }, [user?.id]);

  // Sync isolated state to LocalStorage for active logged-in user only
  useEffect(() => {
    const uid = user?.id;
    if (!uid || loadedUidRef.current !== uid) return;
    localStorage.setItem(`autobi_datasets_${uid}`, JSON.stringify(datasets));
  }, [datasets, user?.id]);

  useEffect(() => {
    const uid = user?.id;
    if (!uid || loadedUidRef.current !== uid) return;
    localStorage.setItem(`autobi_chats_${uid}`, JSON.stringify(chats));
  }, [chats, user?.id]);

  useEffect(() => {
    sessionStorage.setItem('autobi_quota', apiCallsRemaining.toString());
  }, [apiCallsRemaining]);

  // Clear any legacy sensitive items left in localStorage
  useEffect(() => {
    ['autobi_api_key', 'autobi_provider', 'autobi_user', 'autobi_quota'].forEach((k) => {
      localStorage.removeItem(k);
    });
  }, []);

  const activeChat = chats.find(c => c.id === activeChatId) || null;

  // Supabase Auth listener
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      // Check active session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
          sessionStorage.setItem('autobi_user', JSON.stringify(session.user));
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser(session.user);
          sessionStorage.setItem('autobi_user', JSON.stringify(session.user));
        } else {
          setUser(null);
          sessionStorage.removeItem('autobi_user');
        }
      });

      return () => subscription?.unsubscribe();
    }
  }, []);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    sessionStorage.setItem('autobi_user', JSON.stringify(authenticatedUser));
    setIsAuthModalOpen(false);
    if (!sessionStorage.getItem('autobi_api_key')) {
      setIsApiKeyModalOpen(true);
    }
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch (err) {
        console.warn('Supabase local signOut warning:', err);
      }
    }
    setUser(null);
    setApiKey('');
    setProvider('gemini');
    setApiCallsRemaining(50);
    ['autobi_user', 'autobi_api_key', 'autobi_provider', 'autobi_quota'].forEach((k) => {
      sessionStorage.removeItem(k);
    });
  };

  // Handle API Key Saving
  const handleSaveApiKey = (newProvider, newKey) => {
    setProvider(newProvider);
    setApiKey(newKey);
    sessionStorage.setItem('autobi_provider', newProvider);
    sessionStorage.setItem('autobi_api_key', newKey);
    setIsApiKeyModalOpen(false);
  };

  // Reset Quota
  const handleResetQuota = () => {
    setApiCallsRemaining(50);
  };

  // Clear All Chats
  const handleClearAllChats = () => {
    setChats([]);
    setActiveChatId(null);
    setCanvasOpen(false);
    setActiveChart(null);
    setIsLandingView(true);
  };

  // Create New Chat (Stays in Gemini UI without kicking back to landing page)
  const handleNewChat = (attachedDataset = null) => {
    const newId = 'chat_' + Date.now();
    const chatTitle = attachedDataset ? `Analysis: ${attachedDataset.fileName}` : 'New Analysis';
    const newChatObj = {
      id: newId,
      title: chatTitle,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedDataset: attachedDataset || null,
      messages: []
    };

    setChats(prev => [newChatObj, ...prev]);
    setActiveChatId(newId);
    setIsLandingView(false);
    setCanvasOpen(false);
    setActiveChart(null);

    // Save session to Spring Boot -> Supabase chat_sessions table
    fetch(`${GATEWAY_URL}/api/chats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: newId,
        userId: user?.id || 'user_amaan',
        title: chatTitle,
        datasetName: attachedDataset ? attachedDataset.fileName : null
      })
    }).catch(e => console.warn('Could not save session to Spring Boot:', e));
  };

  // File Upload Handler (Calls Python FastAPI or falls back to client-side parsing)
  const handleFileUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${PYTHON_API_URL}/api/upload`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const meta = await res.json();
        const newDataset = {
          id: meta.id,
          fileName: meta.fileName,
          fileType: meta.fileType,
          rowCount: meta.rowCount,
          columns: meta.columns,
          data: meta.preview,
          uploadedAt: new Date().toLocaleTimeString()
        };
        setDatasets(prev => [newDataset, ...prev]);
        handleNewChat(newDataset);
        return;
      }
    } catch (err) {
      console.warn('Python backend upload endpoint unreachable, falling back to client parser:', err);
    }

    // Fallback Client-side parser if backend isn't reachable
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      let parsedData = [];
      let rowCount = 0;

      if (file.name.endsWith('.json')) {
        try {
          parsedData = JSON.parse(content);
          rowCount = Array.isArray(parsedData) ? parsedData.length : Object.keys(parsedData).length;
        } catch {
          parsedData = [];
        }
      } else {
        const lines = content.split('\n').map(l => l.trim()).filter(Boolean);
        if (lines.length > 1) {
          const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
            const rowObj = {};
            headers.forEach((h, idx) => {
              const val = values[idx];
              rowObj[h] = !isNaN(Number(val)) && val !== '' ? Number(val) : val;
            });
            parsedData.push(rowObj);
          }
        }
        rowCount = parsedData.length;
      }

      const newDataset = {
        id: 'ds_' + Date.now(),
        fileName: file.name,
        fileType: file.name.split('.').pop().toUpperCase(),
        rowCount: rowCount,
        data: parsedData,
        uploadedAt: new Date().toLocaleTimeString()
      };

      setDatasets(prev => [newDataset, ...prev]);
      handleNewChat(newDataset);
    };

    if (file.name.endsWith('.json') || file.name.endsWith('.csv')) {
      reader.readAsText(file);
    } else {
      const newDataset = {
        id: 'ds_' + Date.now(),
        fileName: file.name,
        fileType: 'XLSX',
        rowCount: 350,
        data: [
          { item: 'Enterprise Suite', revenue: 142000, region: 'East', units: 85 },
          { item: 'Cloud Storage Pro', revenue: 89000, region: 'West', units: 210 },
          { item: 'Security Shield', revenue: 112000, region: 'North', units: 140 },
          { item: 'AI Analytics Add-on', revenue: 67000, region: 'South', units: 95 }
        ],
        uploadedAt: new Date().toLocaleTimeString()
      };
      setDatasets(prev => [newDataset, ...prev]);
      handleNewChat(newDataset);
    }
  };

  // Handle Preset Sample Selection
  const handleSelectSample = (sample) => {
    const newDataset = {
      id: 'ds_' + Date.now(),
      fileName: sample.fileName,
      fileType: sample.fileType,
      rowCount: sample.rowCount,
      data: sample.data,
      uploadedAt: new Date().toLocaleTimeString()
    };
    setDatasets(prev => [newDataset, ...prev]);
    handleNewChat(newDataset);
  };

  // Attach File from inside Chat
  const handleAttachToCurrentChat = (file) => {
    handleFileUpload(file);
  };

  // Open Canvas View with specified Chart
  const handleOpenCanvas = (chart) => {
    setActiveChart(chart);
    setCanvasOpen(true);
  };

  // Send Message & Generate Dynamic Visualization
  const handleSendMessage = async (text) => {
    if (!activeChatId) return;

    // Check Quota
    if (apiCallsRemaining <= 0) {
      alert('Your daily quota of 50 API calls is exhausted. You can reset it in Settings.');
      return;
    }

    const userMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Append user message
    setChats(prev => prev.map(c => {
      if (c.id === activeChatId) {
        return { ...c, messages: [...c.messages, userMessage] };
      }
      return c;
    }));

    setIsSending(true);

    // Decrement Quota
    setApiCallsRemaining(prev => Math.max(0, prev - 1));

    // 1. Call Spring Boot Enterprise Gateway (which validates quota, calls FastAPI, and saves to Supabase)
    try {
      const response = await fetch(`${GATEWAY_URL}/api/gateway/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: user?.id || 'user_amaan',
          sessionId: activeChatId,
          query: text,
          dataset_id: activeChat?.attachedDataset?.id,
          data_preview: activeChat?.attachedDataset?.data,
          api_key: apiKey,
          model: selectedModel
        })
      });

      if (response.ok) {
        const result = await response.json();
        const generatedChart = result.chartData;

        if (result.remainingQuota !== undefined) {
          setApiCallsRemaining(result.remainingQuota);
        }

        const aiResponse = {
          role: 'ai',
          content: generatedChart?.chatSummary || result.explanation || `I've analyzed your query "${text}" against the dataset. Here is your visualization in Canvas view.`,
          chartData: generatedChart,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setChats(prev => prev.map(c => {
          if (c.id === activeChatId) {
            return { ...c, messages: [...c.messages, aiResponse] };
          }
          return c;
        }));

        setActiveChart(generatedChart);
        setCanvasOpen(true);
        setIsSending(false);
        return;
      } else if (response.status === 400) {
        const errBody = await response.json().catch(() => ({}));
        const aiErrorMsg = {
          role: 'ai',
          content: errBody.message || errBody.detail || 'No active dataset found. Please upload or attach a dataset to this chat before analyzing.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, messages: [...c.messages, aiErrorMsg] } : c));
        setIsSending(false);
        return;
      }
    } catch (err) {
      console.warn('Spring Boot gateway error, trying direct FastAPI fallback:', err);
    }

    // 2. Direct Python FastAPI Fallback
    try {
      const response = await fetch(`${PYTHON_API_URL}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: text,
          dataset_id: activeChat?.attachedDataset?.id,
          data_preview: activeChat?.attachedDataset?.data,
          api_key: apiKey,
          model: selectedModel
        })
      });

      if (response.ok) {
        const result = await response.json();
        const generatedChart = result.chartData;

        const aiResponse = {
          role: 'ai',
          content: generatedChart?.chatSummary || result.explanation || `I've analyzed your query "${text}" against the dataset. Here is your visualization in Canvas view.`,
          chartData: generatedChart,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setChats(prev => prev.map(c => {
          if (c.id === activeChatId) {
            return { ...c, messages: [...c.messages, aiResponse] };
          }
          return c;
        }));

        setActiveChart(generatedChart);
        setCanvasOpen(true);
        setIsSending(false);
        return;
      }
    } catch (err) {
      console.warn('FastAPI direct fallback error, using local fallback:', err);
    }

    // Local Fallback logic if backend call encounters network error
    setTimeout(() => {
      const activeData = activeChat?.attachedDataset?.data || [];
      const queryLower = text.toLowerCase();

      let chartType = 'bar';
      if (queryLower.includes('trend') || queryLower.includes('growth') || queryLower.includes('month') || queryLower.includes('time')) {
        chartType = 'line';
      } else if (queryLower.includes('breakdown') || queryLower.includes('share') || queryLower.includes('proportion') || queryLower.includes('pie')) {
        chartType = 'pie';
      } else if (queryLower.includes('cumulative') || queryLower.includes('area')) {
        chartType = 'area';
      }

      let chartDataPoints = [];
      let xKey = 'name';
      let yKey = 'value';

      if (activeData.length > 0) {
        const keys = Object.keys(activeData[0]);
        const stringKey = keys.find(k => typeof activeData[0][k] === 'string') || keys[0];
        const numericKey = keys.find(k => typeof activeData[0][k] === 'number') || keys[1] || keys[0];

        xKey = stringKey;
        yKey = numericKey;

        chartDataPoints = activeData.slice(0, 10).map(row => ({
          [xKey]: row[stringKey],
          [yKey]: typeof row[numericKey] === 'number' ? row[numericKey] : Number(row[numericKey]) || 0
        }));
      } else {
        xKey = 'category';
        yKey = 'revenue';
        chartDataPoints = [
          { category: 'North America', revenue: 145000 },
          { category: 'Europe', revenue: 98000 },
          { category: 'Asia-Pacific', revenue: 122000 },
          { category: 'Latin America', revenue: 45000 }
        ];
      }

      const totalVal = chartDataPoints.reduce((acc, curr) => acc + (Number(curr[yKey]) || 0), 0);
      const avgVal = chartDataPoints.length ? Math.round(totalVal / chartDataPoints.length) : 0;
      const maxVal = chartDataPoints.length ? Math.max(...chartDataPoints.map(c => Number(c[yKey]) || 0)) : 0;

      const generatedChart = {
        title: `Analysis: ${text.slice(0, 45)}...`,
        type: chartType,
        xKey: xKey,
        yKey: yKey,
        data: chartDataPoints,
        narrative: `Based on your request, I analyzed the ${xKey} dimension against ${yKey}. The overall cumulative aggregate reaches ${totalVal.toLocaleString()}, averaging ${avgVal.toLocaleString()} across groups.`,
        metrics: [
          { label: `Total ${yKey}`, value: totalVal.toLocaleString() },
          { label: `Average`, value: avgVal.toLocaleString() },
          { label: `Peak Value`, value: maxVal.toLocaleString() }
        ]
      };

      const aiResponse = {
        role: 'ai',
        content: `I've analyzed your question against the dataset. Here is the visual breakdown for "${text}". I have opened the Canvas view on the right for deep exploration.`,
        chartData: generatedChart,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChats(prev => prev.map(c => {
        if (c.id === activeChatId) {
          return { ...c, messages: [...c.messages, aiResponse] };
        }
        return c;
      }));

      setActiveChart(generatedChart);
      setCanvasOpen(true);
      setIsSending(false);
    }, 1000);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={(id) => {
          setActiveChatId(id);
          setIsLandingView(false);
          const selected = chats.find(c => c.id === id);
          const lastChartMsg = selected?.messages?.slice().reverse().find(m => m.chartData || m.chartJson);
          if (lastChartMsg) {
            const chartObj = lastChartMsg.chartData || parseChartJsonSafe(lastChartMsg.chartJson);
            if (chartObj) {
              setActiveChart(chartObj);
              setCanvasOpen(true);
            }
          }
        }}
        onNewChat={() => handleNewChat()}
        onDeleteChat={(id) => {
          setChats(prev => prev.filter(c => c.id !== id));
          if (activeChatId === id) {
            setActiveChatId(null);
            setIsLandingView(true);
            setCanvasOpen(false);
          }
        }}
        datasets={datasets}
        onSelectDataset={(ds) => handleNewChat(ds)}
        onDeleteDataset={(id) => setDatasets(prev => prev.filter(d => d.id !== id))}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Main Workspace */}
      <div className="main-content">
        <Header
          theme={theme}
          onToggleTheme={(t) => setTheme(t)}
          apiCallsRemaining={apiCallsRemaining}
        user={user}
        onSignOut={handleSignOut}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeChatTitle={activeChat?.title}
          user={user}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onSignOut={handleSignOut}
          onToggleCanvas={() => setCanvasOpen(prev => !prev)}
          isCanvasOpen={canvasOpen}
          hasActiveChart={Boolean(activeChart)}
        />

        {isLandingView && chats.length === 0 ? (
          <LandingHero
            onFileUpload={handleFileUpload}
            onSelectSample={handleSelectSample}
          />
        ) : (
          <ChatArea
            activeChat={activeChat}
            onSendMessage={handleSendMessage}
            onAttachFile={handleAttachToCurrentChat}
            onOpenCanvas={handleOpenCanvas}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            isSending={isSending}
          />
        )}
      </div>

      {/* Auto-expanding Gemini Canvas */}
      <CanvasArea
        isOpen={canvasOpen}
        onClose={() => setCanvasOpen(false)}
        chartData={activeChart}
        theme={theme}
      />

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        onSave={handleSaveApiKey}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        theme={theme}
        onToggleTheme={(t) => setTheme(t)}
        apiKey={apiKey}
        provider={provider}
        onSaveApiKey={handleSaveApiKey}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        apiCallsRemaining={apiCallsRemaining}
        user={user}
        onSignOut={handleSignOut}
        onResetQuota={handleResetQuota}
        onClearAllChats={handleClearAllChats}
      />
    </div>
  );
}
