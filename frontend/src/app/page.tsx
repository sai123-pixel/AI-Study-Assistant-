"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileCheck, 
  Clock, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';

export default function Dashboard() {
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>('Ready to boost your learning');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsUploading(true);
    setStatus('Analyzing document...');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/upload`, formData);
      setStatus('Successfully indexed!');
      localStorage.setItem('currentFile', selectedFile.name);
    } catch (err) {
      console.error(err);
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setStatus(`Upload failed: ${err.response.data.detail}`);
      } else {
        setStatus('Upload failed. Is the backend running?');
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="header">
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome Back, Scholar</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Ready to transform your study materials?</p>
        </div>
      </header>

      <section className="dashboard-grid">
        <motion.div 
          className="glass glass-card upload-zone"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <input 
            type="file" 
            id="pdf-upload" 
            accept=".pdf" 
            style={{ display: 'none' }} 
            onChange={handleUpload}
          />
          <label htmlFor="pdf-upload" style={{ cursor: 'pointer', textAlign: 'center' }}>
            <div className="stat-icon" style={{ margin: '0 auto 1.5rem auto' }}>
              <Upload size={32} />
            </div>
            <h2 style={{ marginBottom: '0.5rem' }}>
              {file ? file.name : 'Upload Study Material'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Drop your PDF here or click to browse
            </p>
            <div className={`btn btn-primary ${isUploading ? 'loading' : ''}`}>
              {isUploading ? 'Processing...' : 'Start Learning'}
            </div>
          </label>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="glass glass-card stat-card">
            <div className="stat-icon"><FileCheck /></div>
            <h3>Status</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{status}</p>
          </div>
          
          <div className="glass glass-card stat-card">
            <div className="stat-icon" style={{ background: 'rgba(129, 140, 248, 0.1)', color: 'var(--accent-secondary)' }}>
              <Clock />
            </div>
            <h3>Last Session</h3>
            <p style={{ color: 'var(--text-secondary)' }}>2 hours ago</p>
          </div>
        </div>
      </section>

      <section style={{ marginTop: '4rem' }}>
        <h2 style={{ marginBottom: '2rem' }}>Learning Hub</h2>
        <div className="dashboard-grid">
          {[
            { title: 'AI Summary', desc: 'Get key takeaways in seconds.', path: '/summary', color: 'var(--accent-primary)' },
            { title: 'AI Lectures', desc: 'Tutor-style breakdown of concepts.', path: '/lecture', color: 'var(--accent-secondary)' },
            { title: 'Interactive Quiz', desc: 'Test your knowledge with AI.', path: '/quiz', color: '#10b981' },
            { title: 'Flashcards', desc: 'Master concepts with active recall.', path: '/flashcards', color: '#f59e0b' }
          ].map((item) => (
            <Link key={item.title} href={item.path} style={{ textDecoration: 'none' }}>
              <div className="glass glass-card" style={{ height: '100%', borderColor: 'transparent' }}>
                <h3 style={{ borderLeft: `4px solid ${item.color}`, paddingLeft: '0.75rem', marginBottom: '1rem' }}>
                  {item.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  {item.desc}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                  Open Module <ArrowRight size={16} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
