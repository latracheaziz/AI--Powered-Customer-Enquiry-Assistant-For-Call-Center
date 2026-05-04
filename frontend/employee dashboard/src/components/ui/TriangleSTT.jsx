import { useState, useEffect } from 'react';
import './TriangleSTT.css';
import { sttTranscripts } from '../../data/dummyData';

export default function TriangleSTT() {
  const [activePhrase, setActivePhrase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActivePhrase((prev) => (prev + 1) % sttTranscripts.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="stt-triangle-container">
      <div className="stt-triangle">
        <div className="stt-triangle-content">
          <div className="stt-header">
            <span className="live-dot" /> Live IA STT
          </div>
          <div className="stt-body">
            {sttTranscripts.map((t, i) => (
              <div 
                key={t.id} 
                className={`stt-message ${i === activePhrase ? 'active' : ''} ${t.speaker === 'Client' ? 'client' : 'agent'}`}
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
