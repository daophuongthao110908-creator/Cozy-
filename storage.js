/* ==========================================================================
   Cozy AI Marketing Agent — LocalStorage Persistence Layer
   ========================================================================== */

const STORAGE_KEYS = {
  CONTENTS: 'cozy_ai_contents_v1',
  SETTINGS: 'cozy_ai_settings_v1',
  AGENT5_REPORT: 'cozy_ai_agent5_report_v1',
  TRENDS: 'cozy_ai_trends_v1'
};

const StorageService = {
  loadContents() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CONTENTS);
      if (!raw) {
        const seeded = JSON.parse(JSON.stringify(INITIAL_CONTENTS));
        this.saveContents(seeded);
        return seeded;
      }
      return JSON.parse(raw);
    } catch (err) {
      console.error('Lỗi đọc dữ liệu từ localStorage:', err);
      return JSON.parse(JSON.stringify(INITIAL_CONTENTS));
    }
  },

  saveContents(contents) {
    try {
      localStorage.setItem(STORAGE_KEYS.CONTENTS, JSON.stringify(contents));
    } catch (err) {
      console.error('Lỗi lưu dữ liệu vào localStorage:', err);
    }
  },

  loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) return { apiKey: '', model: 'gpt-4o-mini' };
      return JSON.parse(raw);
    } catch {
      return { apiKey: '', model: 'gpt-4o-mini' };
    }
  },

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  loadAgent5Report() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AGENT5_REPORT);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveAgent5Report(report) {
    localStorage.setItem(STORAGE_KEYS.AGENT5_REPORT, JSON.stringify(report));
  },

  loadTrends() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TRENDS);
      if (!raw) {
        const seeded = JSON.parse(JSON.stringify(INITIAL_SOCIAL_TRENDS));
        this.saveTrends(seeded);
        return seeded;
      }
      return JSON.parse(raw);
    } catch {
      return JSON.parse(JSON.stringify(INITIAL_SOCIAL_TRENDS));
    }
  },

  saveTrends(trends) {
    localStorage.setItem(STORAGE_KEYS.TRENDS, JSON.stringify(trends));
  },

  resetDemoData() {
    const seeded = JSON.parse(JSON.stringify(INITIAL_CONTENTS));
    const seededTrends = JSON.parse(JSON.stringify(INITIAL_SOCIAL_TRENDS));
    this.saveContents(seeded);
    this.saveTrends(seededTrends);
    localStorage.removeItem(STORAGE_KEYS.AGENT5_REPORT);
    return seeded;
  }
};
