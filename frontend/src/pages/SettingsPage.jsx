import { motion } from "framer-motion";
import { Moon, Sun, Globe, Bell, Shield, Palette } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="flex-1 px-8 py-6 w-full max-w-3xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          {t('settings_title') || 'Settings'}
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Manage your application preferences
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-5"
      >
        {/* Appearance */}
        <SettingsSection
          icon={Palette}
          title="Appearance"
          description="Customize the look and feel"
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Theme
              </p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Switch between light and dark mode
              </p>
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggleTheme}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
              style={{
                background: "var(--active-bg)",
                color: "var(--text-primary)",
                border: "1px solid var(--glass-border)",
              }}
            >
              {theme === "dark" ? (
                <>
                  <Moon className="w-4 h-4 text-brand-400" />
                  Dark Mode
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-warning" />
                  Light Mode
                </>
              )}
            </motion.button>
          </div>
        </SettingsSection>

        {/* Language */}
        <SettingsSection
          icon={Globe}
          title="Language & Region"
          description="Set your preferred language"
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Language
              </p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Interface display language
              </p>
            </div>
            <select
              className="input-field !w-auto !py-2 !text-sm"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="en">English (US)</option>
              <option value="fr">Français</option>
              <option value="ar">العربية (Arabic)</option>
            </select>
          </div>
        </SettingsSection>

        {/* Security */}
        <SettingsSection
          icon={Shield}
          title="Security"
          description="Account security settings"
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className="text-sm font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Two-Factor Authentication
              </p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Add an extra layer of security
              </p>
            </div>
            <button className="btn-secondary !text-xs">
              Enable 2FA
            </button>
          </div>
        </SettingsSection>
      </motion.div>
    </div>
  );
}

function SettingsSection({ icon: Icon, title, description, children }) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2 rounded-xl bg-brand-500/15">
          <Icon className="w-5 h-5 text-brand-400" />
        </div>
        <div>
          <h3
            className="text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {title}
          </h3>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {description}
          </p>
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function ToggleOption({ label, description, defaultChecked }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p
          className="text-sm font-medium"
          style={{ color: "var(--text-primary)" }}
        >
          {label}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
          {description}
        </p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          defaultChecked={defaultChecked}
        />
        <div className="w-10 h-5 rounded-full peer transition-colors duration-200"
          style={{ background: "var(--surface-600)" }}
        />
        <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 peer-checked:translate-x-5 shadow-sm" />
      </label>
    </div>
  );
}
