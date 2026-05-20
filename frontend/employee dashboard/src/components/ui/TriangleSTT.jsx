/**
 * TriangleSTT — animated live STT (speech-to-text) demo widget.
 * Cycles through demo transcripts on a 4-second interval.
 */
import { useState, useEffect } from 'react';
import './TriangleSTT.css';
import { sttTranscripts } from '../../data/dummyData';

export default function TriangleSTT() {
  const [activeIndex, setActiveIndex] = useState(0);

  // Auto-advance the active transcript line every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % sttTranscripts.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="stt-triangle-container">
      <div className="stt-triangle">
        <div className="stt-triangle-content">
          {/* Live indicator header */}
          <div className="stt-header">
            <span className="live-dot" /> Live IA STT
          </div>

          {/* Transcript lines — only the active one is highlighted */}
          <div className="stt-body">
            {sttTranscripts.map((t, i) => (
              <div
                key={t.id}
                className={`stt-message ${i === activeIndex ? 'active' : ''} ${t.speaker === 'Client' ? 'client' : 'agent'}`}
              >
                <strong>{t.speaker}:</strong> {t.text}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="stt-glow" />
    </div>
  );
}
