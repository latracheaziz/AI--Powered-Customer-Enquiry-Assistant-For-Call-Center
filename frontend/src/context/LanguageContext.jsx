import { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  en: {
    // Settings
    settings_title: "Settings",
    settings_desc: "Manage your account, preferences, and configurations.",
    profile: "Profile",
    appearance: "Appearance",
    notifications: "Notifications",
    security: "Security",
    billing: "Billing",
    localization: "Localization",
    language_lbl: "Language",
    save_btn: "Save Changes",
    saved_btn: "Saved!",
    // Sidebar / Common
    dashboard: "Dashboard",
    start_call: "Start Call",
    my_work: "My Work",
    team: "Team",
    analytics: "Analytics",
    logout: "Log out"
  },
  fr: {
    settings_title: "Paramètres",
    settings_desc: "Gérez votre compte, vos préférences et vos configurations.",
    profile: "Profil",
    appearance: "Apparence",
    notifications: "Notifications",
    security: "Sécurité",
    billing: "Facturation",
    localization: "Localisation",
    language_lbl: "Langue",
    save_btn: "Enregistrer",
    saved_btn: "Enregistré !",
    dashboard: "Tableau de Bord",
    start_call: "Démarrer Appel",
    my_work: "Mon Travail",
    team: "Équipe",
    analytics: "Analytique",
    logout: "Déconnexion"
  },
  ar: {
    settings_title: "الإعدادات",
    settings_desc: "إدارة الحساب والتفضيلات والإعدادات الخاصة بك.",
    profile: "الملف الشخصي",
    appearance: "المظهر",
    notifications: "الإشعارات",
    security: "الأمان",
    billing: "الفواتير",
    localization: "اللغة والمنطقة",
    language_lbl: "اللغة",
    save_btn: "حفظ التغييرات",
    saved_btn: "تم الحفظ!",
    dashboard: "لوحة التحكم",
    start_call: "بدء مكالمة",
    my_work: "عملي",
    team: "الفريق",
    analytics: "التحليلات",
    logout: "تسجيل خروج"
  }
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('emp_lang') || 'en');

  useEffect(() => {
    localStorage.setItem('emp_lang', lang);
    if (lang === 'ar') {
      document.body.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.body.dir = 'ltr';
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const t = (key) => {
    return translations[lang]?.[key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
