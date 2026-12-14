import React, { useState, useRef } from 'react';
import {
  Sparkles,
  UploadCloud,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
  BarChart2,
  PieChart,
  CheckCircle2
} from 'lucide-react';

export default function LandingHero({ onFileUpload, onSelectSample }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestStep, setIngestStep] = useState('Reading headers...');
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const sampleDatasets = [
    {
      id: 'ecommerce-sales',
      fileName: 'ecommerce_q3_sales.csv',
      fileType: 'CSV',
      rowCount: 450,
      description: 'Regional sales, profit margins, product categories, and revenue',
      data: [
        { product: 'MacBook Pro 16"', category: 'Electronics', region: 'North America', sales: 125000, profit: 34000, month: 'July' },
        { product: 'iPhone 15 Pro', category: 'Electronics', region: 'North America', sales: 198000, profit: 62000, month: 'July' },
        { product: 'Sony WH-1000XM5', category: 'Audio', region: 'Europe', sales: 48000, profit: 15200, month: 'August' },
        { product: 'iPad Air M2', category: 'Electronics', region: 'Asia-Pacific', sales: 86000, profit: 24500, month: 'August' },
        { product: 'Dell XPS 15', category: 'Electronics', region: 'Europe', sales: 94000, profit: 21000, month: 'September' },
        { product: 'Bose QuietComfort', category: 'Audio', region: 'North America', sales: 62000, profit: 19500, month: 'September' }
      ]
    },
    {
      id: 'marketing-metrics',
      fileName: 'marketing_campaign_performance.xlsx',
      fileType: 'XLSX',
      rowCount: 320,
      description: 'Ad spend, CTR, conversion rates, and CAC across Google & Meta',
      data: [
        { channel: 'Google Search Ads', spend: 32000, conversions: 1450, cac: 22.06, roi: 3.4 },
        { channel: 'Meta Instagram', spend: 28000, conversions: 1120, cac: 25.00, roi: 2.8 },
        { channel: 'YouTube Video Ads', spend: 18500, conversions: 620, cac: 29.83, roi: 2.1 },
        { channel: 'LinkedIn B2B', spend: 22000, conversions: 510, cac: 43.13, roi: 3.9 },
        { channel: 'Email Retargeting', spend: 6500, conversions: 890, cac: 7.30, roi: 6.2 }
      ]
    },
    {
      id: 'saas-churn-growth',
      fileName: 'saas_monthly_growth.json',
      fileType: 'JSON',
      rowCount: 680,
      description: 'ARR growth, churn rates, user signups, and LTV over 12 months',
      data: [
        { month: 'Jan', arr: 120000, churnRate: 2.1, newUsers: 480 },
        { month: 'Feb', arr: 135000, churnRate: 1.9, newUsers: 540 },
        { month: 'Mar', arr: 152000, churnRate: 1.8, newUsers: 610 },
        { month: 'Apr', arr: 171000, churnRate: 2.0, newUsers: 680 },
        { month: 'May', arr: 195000, churnRate: 1.6, newUsers: 790 },
        { month: 'Jun', arr: 224000, churnRate: 1.5, newUsers: 910 }
      ]
    }
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (file) => {
    if (!file) return;
    const validExtensions = ['.csv', '.xlsx', '.xls', '.json'];
    const hasValidExt = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

    if (!hasValidExt) {
      alert('Please upload an Excel (.xlsx, .xls), CSV (.csv), or JSON (.json) file.');
      return;
    }

    // Trigger cool ingestion animation
    setIsIngesting(true);
    setProgress(15);
    setIngestStep('Reading binary headers & sheets...');

    setTimeout(() => {
      setProgress(45);
      setIngestStep('Detecting data types & schema...');
    }, 600);

    setTimeout(() => {
      setProgress(80);
      setIngestStep('Indexing columns for LLM analysis...');
    }, 1300);

    setTimeout(() => {
      setProgress(100);
      setIngestStep('Dataset loaded successfully!');
      setTimeout(() => {
        setIsIngesting(false);
        onFileUpload(file);
      }, 500);
    }, 2000);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="landing-container animate-fade-in">
      <div className="hero-aura" />

      <div className="hero-content">
        <div className="hero-pill-badge">
          <Sparkles size={14} />
          <span>Next-Gen Gemini AI Business Intelligence</span>
        </div>

        <h1 className="hero-title">
          Explore your data with <span className="gradient-text">Conversational BI</span>
        </h1>

        <p className="hero-subtitle">
          Upload spreadsheets, ask questions in plain English, and watch AutoBI auto-filter columns, synthesize trends, and render interactive Tableau-quality charts on the fly.
        </p>

        {isIngesting ? (
          <div className="ingestion-card animate-fade-in">
            <div className="pulse-loader" />
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>Ingesting Dataset</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{ingestStep}</p>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : (
          <div
            className={`upload-dropzone ${isDragging ? 'drag-active' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".csv,.xlsx,.xls,.json"
              onChange={handleFileInputChange}
            />

            <div className="upload-icon-circle">
              <UploadCloud size={30} />
            </div>

            <div>
              <div className="upload-text-main">
                Drop your spreadsheet here, or <span style={{ color: 'var(--primary-blue)', textDecoration: 'underline' }}>browse</span>
              </div>
              <div className="upload-text-sub">
                AutoBI analyzes and isolates your data per chat session
              </div>
            </div>

            <div className="supported-formats">
              <span className="format-chip">.CSV</span>
              <span className="format-chip">.XLSX</span>
              <span className="format-chip">.XLS</span>
              <span className="format-chip">.JSON</span>
            </div>
          </div>
        )}

        {/* Sample Datasets */}
        {!isIngesting && (
          <div className="sample-datasets-box">
            <div className="sample-title">Or test with a pre-configured sample dataset:</div>
            <div className="sample-cards-grid">
              {sampleDatasets.map((sample) => (
                <div
                  key={sample.id}
                  className="sample-card"
                  onClick={() => onSelectSample(sample)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="sample-card-title">{sample.fileName}</span>
                    <span className="dataset-badge">{sample.fileType}</span>
                  </div>
                  <span className="sample-card-desc">{sample.description}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: 'var(--primary-blue)', marginTop: 4 }}>
                    <span>Launch analytics</span>
                    <ArrowRight size={12} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
