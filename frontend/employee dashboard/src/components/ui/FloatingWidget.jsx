import { useState, useRef } from 'react';
import { HiOutlineSparkles, HiOutlineXMark } from 'react-icons/hi2';
import './FloatingWidget.css';

export default function FloatingWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="fw-container">
      {isOpen && (
        <div className="fw-popup">
          <div className="fw-popup-header">
            <h4>Employee Assistant</h4>
            <button className="fw-close" onClick={() => setIsVisible(false)}><HiOutlineXMark /></button>
          </div>
          <div className="fw-popup-body">
            <p>Welcome to your new dashboard! Need help navigating the new features?</p>
            <div className="fw-actions">
              <button className="fw-btn primary">Take a Tour</button>
              <button className="fw-btn ghost" onClick={() => setIsOpen(false)}>Maybe Later</button>
            </div>
          </div>
        </div>
      )}
      <button
        className={`fw-trigger ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <HiOutlineXMark /> : <HiOutlineSparkles />}
      </button>
    </div>
  );
}
