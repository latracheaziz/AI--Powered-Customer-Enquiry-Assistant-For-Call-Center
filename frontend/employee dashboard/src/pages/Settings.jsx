/**
 * Settings page — tabbed interface for Profile, Appearance, Notifications,
 * Security, Billing, and Localization settings.
 */
import { useState } from 'react';
import Card   from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge  from '../components/ui/Badge';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useTheme } from '../context/ThemeContext';
import './Settings.css';
import {
  HiOutlineUser, HiOutlineBell, HiOutlineShieldCheck,
  HiOutlinePaintBrush, HiOutlineGlobeAlt, HiOutlineCreditCard,
  HiOutlineCheckCircle,
} from 'react-icons/hi2';

// Tab definitions
const TABS = [
  { key: 'profile',       label: 'Profile',       icon: HiOutlineUser       },
  { key: 'appearance',    label: 'Appearance',    icon: HiOutlinePaintBrush },
  { key: 'notifications', label: 'Notifications', icon: HiOutlineBell       },
  { key: 'security',      label: 'Security',      icon: HiOutlineShieldCheck},
  { key: 'billing',       label: 'Billing',       icon: HiOutlineCreditCard },
  { key: 'localization',  label: 'Localization',  icon: HiOutlineGlobeAlt   },
];

// Reusable scroll-reveal animation wrapper
function RevealSection({ children, delay = 0 }) {
  const [ref, visible] = useScrollReveal();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(20px)',
      transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

// Accessible toggle switch component
function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="setting-toggle-row">
      <div>
        <div className="setting-toggle-label">{label}</div>
        {description && <div className="setting-toggle-desc">{description}</div>}
      </div>
      <button
        className={`toggle-switch ${checked ? 'on' : ''}`}
        onClick={() => onChange(!checked)}
        role="switch"
        aria-checked={checked}
      >
        <span className="toggle-thumb" />
      </button>
    </div>
  );
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const { isDark, toggleTheme }   = useTheme();
  const [saved, setSaved]         = useState(false);

  const [notifs, setNotifs] = useState({
    email: true, push: true, sms: false, marketing: false, security: true, updates: true,
  });

  const [profile, setProfile] = useState({
    name: 'Aziz', email: 'aziz@example.com', role: 'Admin', company: 'Dashboard Inc.',
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const updateNotif  = (key, val)  => setNotifs((prev)  => ({ ...prev, [key]: val }));
  const updateProfile = (key, val) => setProfile((prev) => ({ ...prev, [key]: val }));
  const currentTheme = isDark ? 'dark' : 'light';

  return (
    <div className="settings-page">
      <div className="page-header animate-fade-in">
        <div>
          <h1>Settings</h1>
          <p>Manage your account, preferences, and configurations.</p>
        </div>
        <Button variant="primary" size="sm" icon={saved ? HiOutlineCheckCircle : undefined} onClick={handleSave}>
          {saved ? 'Saved!' : 'Save Changes'}
        </Button>
      </div>

      <div className="settings-layout">
        {/* Sidebar tab navigation */}
        <RevealSection>
          <Card padding={false}>
            <nav className="settings-tabs">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  className={`settings-tab ${activeTab === key ? 'active' : ''}`}
                  onClick={() => setActiveTab(key)}
                >
                  <Icon /> {label}
                </button>
              ))}
            </nav>
          </Card>
        </RevealSection>

        {/* Content panel */}
        <div className="settings-content">

          {activeTab === 'profile' && (
            <RevealSection>
              <Card title="Profile Information" subtitle="Update your personal details">
                <div className="settings-form">
                  <div className="settings-avatar-row">
                    <div className="settings-avatar">AZ</div>
                    <div>
                      <Button variant="secondary" size="sm">Change Avatar</Button>
                      <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '6px' }}>JPG, PNG, GIF – max 2MB</p>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input value={profile.name} onChange={(e) => updateProfile('name', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value={profile.email} onChange={(e) => updateProfile('email', e.target.value)} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Role</label>
                      <input value={profile.role} onChange={(e) => updateProfile('role', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Company</label>
                      <input value={profile.company} onChange={(e) => updateProfile('company', e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Bio</label>
                    <textarea rows={3} placeholder="Tell us about yourself…" />
                  </div>
                </div>
              </Card>
            </RevealSection>
          )}

          {activeTab === 'appearance' && (
            <RevealSection>
              <Card title="Appearance" subtitle="Customize how the dashboard looks">
                <div className="settings-form">
                  <div className="setting-group-label">Theme</div>
                  <div className="theme-options">
                    {['dark', 'light'].map((t) => (
                      <button
                        key={t}
                        className={`theme-option ${currentTheme === t ? 'active' : ''}`}
                        onClick={() => { if (currentTheme !== t) toggleTheme(); }}
                      >
                        <div className={`theme-preview theme-preview--${t}`} />
                        <span>{t.charAt(0).toUpperCase() + t.slice(1)}</span>
                      </button>
                    ))}
                  </div>
                  <div className="setting-group-label" style={{ marginTop: '24px' }}>Accent Color</div>
                  <div className="color-options">
                    {['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'].map((c) => (
                      <button key={c} className="color-swatch" style={{ background: c }} title={c} />
                    ))}
                  </div>
                  <div className="setting-group-label" style={{ marginTop: '24px' }}>Interface</div>
                  <Toggle label="Compact mode"   description="Reduce spacing for a denser layout"          checked={false} onChange={() => {}} />
                  <Toggle label="Animations"     description="Enable motion effects and transitions"        checked={true}  onChange={() => {}} />
                  <Toggle label="Custom cursor"  description="Show the animated cursor trail"               checked={true}  onChange={() => {}} />
                </div>
              </Card>
            </RevealSection>
          )}

          {activeTab === 'notifications' && (
            <RevealSection>
              <Card title="Notification Preferences" subtitle="Choose how you want to be notified">
                <div className="settings-form">
                  <div className="setting-group-label">Channels</div>
                  <Toggle label="Email notifications" description="Get notified via email"    checked={notifs.email}     onChange={(v) => updateNotif('email', v)} />
                  <Toggle label="Push notifications"  description="Browser push alerts"       checked={notifs.push}      onChange={(v) => updateNotif('push', v)} />
                  <Toggle label="SMS notifications"   description="Text message alerts"       checked={notifs.sms}       onChange={(v) => updateNotif('sms', v)} />
                  <div className="setting-group-label" style={{ marginTop: '24px' }}>Types</div>
                  <Toggle label="Marketing & offers"  description="Promotions and new features" checked={notifs.marketing} onChange={(v) => updateNotif('marketing', v)} />
                  <Toggle label="Security alerts"     description="Login and account activity"  checked={notifs.security}  onChange={(v) => updateNotif('security', v)} />
                  <Toggle label="Product updates"     description="Releases and improvements"   checked={notifs.updates}   onChange={(v) => updateNotif('updates', v)} />
                </div>
              </Card>
            </RevealSection>
          )}

          {activeTab === 'security' && (
            <RevealSection>
              <Card title="Security" subtitle="Manage your password and 2FA">
                <div className="settings-form">
                  <div className="form-group">
                    <label>Current Password</label>
                    <input type="password" placeholder="••••••••" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>New Password</label>
                      <input type="password" placeholder="••••••••" />
                    </div>
                    <div className="form-group">
                      <label>Confirm Password</label>
                      <input type="password" placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="security-section">
                    <div className="security-section-title">Two-Factor Authentication</div>
                    <Toggle label="Enable 2FA" description="Add an extra layer of security with TOTP" checked={false} onChange={() => {}} />
                  </div>
                  <div className="security-section">
                    <div className="security-section-title">Active Sessions</div>
                    <div className="session-list">
                      {[
                        { device: 'Chrome on Windows', location: 'Algiers, Algeria', current: true  },
                        { device: 'Safari on iPhone',  location: 'Algiers, Algeria', current: false },
                      ].map((s, i) => (
                        <div key={i} className="session-row">
                          <div>
                            <span className="session-device">{s.device}</span>
                            <span className="session-location">{s.location}</span>
                          </div>
                          {s.current
                            ? <Badge variant="success" dot>Current</Badge>
                            : <Button variant="ghost" size="sm">Revoke</Button>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </RevealSection>
          )}

          {activeTab === 'billing' && (
            <RevealSection>
              <Card title="Billing & Plan" subtitle="Manage your subscription and payment methods">
                <div className="settings-form">
                  <div className="plan-box">
                    <div className="plan-box-top">
                      <div>
                        <div className="plan-name">Pro Plan</div>
                        <div className="plan-price">$29 <span>/month</span></div>
                      </div>
                      <Badge variant="primary">Active</Badge>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      Unlimited charts, 10 team members, priority support, API access.
                    </p>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                      <Button variant="primary" size="sm">Upgrade to Enterprise</Button>
                      <Button variant="ghost"   size="sm">Cancel Plan</Button>
                    </div>
                  </div>
                  <div className="setting-group-label" style={{ marginTop: '24px' }}>Payment Method</div>
                  <div className="payment-card">
                    <span className="payment-card-icon">💳</span>
                    <span>•••• •••• •••• 4242</span>
                    <span style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>Expires 08/27</span>
                    <Button variant="ghost" size="sm" style={{ marginLeft: 'auto' }}>Update</Button>
                  </div>
                </div>
              </Card>
            </RevealSection>
          )}

          {activeTab === 'localization' && (
            <RevealSection>
              <Card title="Localization" subtitle="Configure language, timezone, and formats">
                <div className="settings-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Language</label>
                      <select defaultValue="en">
                        <option value="en">English (US)</option>
                        <option value="fr">French</option>
                        <option value="ar">Arabic</option>
                        <option value="es">Spanish</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Timezone</label>
                      <select defaultValue="utc1">
                        <option value="utc0">UTC+0 (London)</option>
                        <option value="utc1">UTC+1 (Algiers)</option>
                        <option value="utc2">UTC+2 (Cairo)</option>
                        <option value="utcm5">UTC-5 (New York)</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Date Format</label>
                      <select defaultValue="dmy">
                        <option value="dmy">DD/MM/YYYY</option>
                        <option value="mdy">MM/DD/YYYY</option>
                        <option value="ymd">YYYY-MM-DD</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Currency</label>
                      <select defaultValue="usd">
                        <option value="usd">USD ($)</option>
                        <option value="eur">EUR (€)</option>
                        <option value="gbp">GBP (£)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </Card>
            </RevealSection>
          )}
        </div>
      </div>
    </div>
  );
}
