import { useState, useEffect } from 'react';
import UICard from '../../components/ui/UICard';
import Button from '../../components/ui/Button';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import './EmpSettings.css';
import {
  HiOutlineUser,
  HiOutlinePaintBrush,
  HiOutlineCheckCircle,
  HiCheck,
} from 'react-icons/hi2';

function RevealSection({ children, delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
    }}>{children}</div>
  );
}

const ACCENT_COLORS = [
  { hex: '#6366f1', label: 'Indigo'  },
  { hex: '#06b6d4', label: 'Cyan'    },
  { hex: '#10b981', label: 'Emerald' },
  { hex: '#f59e0b', label: 'Amber'   },
  { hex: '#ef4444', label: 'Red'     },
  { hex: '#8b5cf6', label: 'Violet'  },
];

// Detect which accent is currently applied (fallback to indigo)
function getStoredAccent() {
  return localStorage.getItem('emp_accent_color') || '#6366f1';
}

function applyAccent(hex) {
  document.documentElement.style.setProperty('--brand-500', hex);
  // Remove any previously injected accent style
  const prev = document.getElementById('__emp_accent_style__');
  if (prev) prev.remove();
  const style = document.createElement('style');
  style.id = '__emp_accent_style__';
  style.innerHTML = `
    .btn-primary { background: linear-gradient(135deg, ${hex}, ${hex}dd) !important; box-shadow: 0 4px 14px ${hex}40 !important; }
    .gradient-text { background-image: linear-gradient(to right, ${hex}, ${hex}dd) !important; }
  `;
  document.head.appendChild(style);
  localStorage.setItem('emp_accent_color', hex);
}

const tabs = [
  { key: 'profile',    label: 'profile',    icon: HiOutlineUser       },
  { key: 'appearance', label: 'appearance', icon: HiOutlinePaintBrush },
];

export default function EmpSettings() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab]   = useState('profile');
  const isDark = theme === 'dark';

  // ── Profile state ──────────────────────────────────────────
  const [profile, setProfile] = useState({
    name:  user?.full_name || '',
    role:  user?.role      || '',
    bio:   user?.bio       || '',
  });

  // Keep in sync if the auth user object updates externally
  useEffect(() => {
    setProfile({
      name: user?.full_name || '',
      role: user?.role      || '',
      bio:  user?.bio       || '',
    });
  }, [user]);

  const [saved,      setSaved]      = useState(false);
  const [saveError,  setSaveError]  = useState(false);

  const handleSave = async () => {
    if (!profile.name.trim()) {
      setSaveError(true);
      setTimeout(() => setSaveError(false), 2500);
      return;
    }
    try {
      updateUser({
        full_name: profile.name.trim(),
        role:      profile.role.trim(),
        bio:       profile.bio.trim(),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  // ── Accent Color state ─────────────────────────────────────
  const [accentColor, setAccentColor] = useState(getStoredAccent);

  const handleAccentChange = (hex) => {
    setAccentColor(hex);
    applyAccent(hex);
  };

  // Apply stored accent on first mount
  useEffect(() => {
    applyAccent(accentColor);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="emp-settings-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>{t('settings_title')}</h1>
          <p>{t('settings_desc')}</p>
        </div>
        {activeTab === 'profile' && (
          <Button
            variant={saved ? 'success' : saveError ? 'danger' : 'primary'}
            size="sm"
            icon={saved ? HiOutlineCheckCircle : undefined}
            onClick={handleSave}
          >
            {saved ? t('saved_btn') : saveError ? 'Name is required' : t('save_btn')}
          </Button>
        )}
      </div>

      <div className="emp-settings-layout">
        <RevealSection>
          <UICard padding={false}>
            <nav className="emp-settings-tabs">
              {tabs.map((tObj) => {
                const Icon = tObj.icon;
                return (
                  <button
                    key={tObj.key}
                    className={`emp-settings-tab ${activeTab === tObj.key ? 'active' : ''}`}
                    onClick={() => setActiveTab(tObj.key)}
                  >
                    <Icon /> {t(tObj.label)}
                  </button>
                );
              })}
            </nav>
          </UICard>
        </RevealSection>

        <div className="emp-settings-content">

          {/* ── Profile Tab ──────────────────────────────── */}
          {activeTab === 'profile' && (
            <RevealSection>
              <UICard title="Profile Information" subtitle="Update your personal details">
                <div className="emp-settings-form">

                  {/* Avatar */}
                  <div className="emp-settings-avatar-row">
                    <div className="emp-settings-avatar">
                      {(profile.name || user?.email || 'A').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {profile.name || '—'}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        {user?.email || ''}
                      </div>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="emp-form-group">
                    <label>Full Name <span style={{ color: '#ef4444' }}>*</span></label>
                    <input
                      value={profile.name}
                      placeholder="Your full name"
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      style={saveError && !profile.name.trim() ? { borderColor: '#ef4444' } : {}}
                    />
                  </div>

                  {/* Role */}
                  <div className="emp-form-group">
                    <label>Role / Position</label>
                    <input
                      value={profile.role}
                      placeholder="e.g. Senior Developer"
                      onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                    />
                  </div>

                  {/* Bio */}
                  <div className="emp-form-group">
                    <label>Bio</label>
                    <textarea
                      rows={4}
                      placeholder="Tell us a little about yourself…"
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    />
                  </div>

                  {/* Email — read-only display */}
                  <div className="emp-form-group">
                    <label>Email</label>
                    <input value={user?.email || ''} readOnly disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                  </div>

                </div>
              </UICard>
            </RevealSection>
          )}

          {/* ── Appearance Tab ───────────────────────────── */}
          {activeTab === 'appearance' && (
            <RevealSection>
              <UICard title="Appearance" subtitle="Customize how the dashboard looks">
                <div className="emp-settings-form">

                  {/* Theme */}
                  <div className="emp-setting-group-label">Theme</div>
                  <div className="emp-theme-options">
                    {['dark', 'light'].map((t) => (
                      <button
                        key={t}
                        className={`emp-theme-option ${(isDark ? 'dark' : 'light') === t ? 'active' : ''}`}
                        onClick={() => { if ((isDark ? 'dark' : 'light') !== t) toggleTheme(); }}
                      >
                        <div className={`emp-theme-preview emp-theme-preview--${t}`} />
                        <span>{t.charAt(0).toUpperCase() + t.slice(1)}</span>
                      </button>
                    ))}
                  </div>

                  {/* Accent Color */}
                  <div className="emp-setting-group-label" style={{ marginTop: 24 }}>Accent Color</div>
                  <div className="emp-color-options">
                    {ACCENT_COLORS.map(({ hex, label }) => {
                      const isSelected = accentColor === hex;
                      return (
                        <button
                          key={hex}
                          className={`emp-color-swatch ${isSelected ? 'selected' : ''}`}
                          style={{ background: hex }}
                          title={label}
                          onClick={() => handleAccentChange(hex)}
                        >
                          {isSelected && (
                            <HiCheck style={{ color: '#fff', fontSize: 16, pointerEvents: 'none' }} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    Selected: <strong style={{ color: accentColor }}>{ACCENT_COLORS.find(c => c.hex === accentColor)?.label}</strong>
                  </p>

                </div>
              </UICard>
            </RevealSection>
          )}

        </div>
      </div>
    </div>
  );
}
