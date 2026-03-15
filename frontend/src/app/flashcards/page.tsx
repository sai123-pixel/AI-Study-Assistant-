"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ChevronLeft, ChevronRight, RefreshCw, Rotate3d, Check } from 'lucide-react';
import axios from 'axios';

interface Card {
  front: string;
  back: string;
}

export default function FlashcardsPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchCards = async () => {
    const filename = localStorage.getItem('currentFile');
    if (!filename) {
      setError("Please upload a document first.");
      return;
    }

    setLoading(true);
    setError("");
    setCurrentIndex(0);
    setIsFlipped(false);
    
    try {
      const res = await axios.post('http://localhost:8000/flashcards', { filename });
      setCards(res.data.flashcards);
    } catch (err) {
      setError("Failed to load flashcards.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(c => c + 1), 100);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(c => c - 1), 100);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="header">
        <div>
          <h1>Flashcards</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Master key terms through active recall.</p>
        </div>
        <button onClick={fetchCards} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={18} />
          <span>New Set</span>
        </button>
      </header>

      {error && (
        <div className="glass glass-card" style={{ borderColor: 'var(--error)', color: 'var(--error)', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
          <div className="stat-icon spin" style={{ margin: '0 auto 1.5rem auto' }}><RefreshCw size={32} /></div>
          <h2>Creating Flashcards...</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Extracting definitions and key terms.</p>
        </div>
      ) : cards.length > 0 ? (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            Card {currentIndex + 1} of {cards.length}
          </div>

          <div style={{ perspective: '1000px', height: '400px', position: 'relative' }}>
            <motion.div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                transformStyle: 'preserve-3d',
                cursor: 'pointer'
              }}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
              onClick={() => setIsFlipped(!isFlipped)}
            >
              {/* Front Side */}
              <div 
                className="glass"
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  backfaceVisibility: 'hidden',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '3rem',
                  textAlign: 'center',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                  border: '1px solid rgba(56, 189, 248, 0.2)'
                }}
              >
                <Layers size={40} color="var(--accent-primary)" style={{ marginBottom: '2rem', opacity: 0.5 }} />
                <h2 style={{ fontSize: '2rem', lineHeight: '1.4' }}>{cards[currentIndex].front}</h2>
                <div style={{ position: 'absolute', bottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <Rotate3d size={16} /> Click to flip
                </div>
              </div>

              {/* Back Side */}
              <div 
                className="glass"
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  borderRadius: 'var(--radius-lg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '3rem',
                  textAlign: 'center',
                  background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.9))',
                  border: '1px solid rgba(129, 140, 248, 0.4)'
                }}
              >
                <Check size={40} color="var(--success)" style={{ marginBottom: '2rem', opacity: 0.5 }} />
                <p style={{ fontSize: '1.4rem', lineHeight: '1.6' }}>{cards[currentIndex].back}</p>
                <div style={{ position: 'absolute', bottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <Rotate3d size={16} /> Click to return
                </div>
              </div>
            </motion.div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '3rem' }}>
            <button 
              onClick={prevCard} 
              disabled={currentIndex === 0}
              className="glass"
              style={{ width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: currentIndex === 0 ? 0.3 : 1 }}
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={nextCard} 
              disabled={currentIndex === cards.length - 1}
              className="glass"
              style={{ width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: currentIndex === cards.length - 1 ? 0.3 : 1 }}
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      ) : (
        <div className="glass glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
          <p>Ready to start memorizing?</p>
          <button onClick={fetchCards} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Generate Flashcards</button>
        </div>
      )}

      <style jsx>{`
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
