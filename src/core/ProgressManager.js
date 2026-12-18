const STORAGE_KEY = 'ceramic_aperture_progress_v1';

/**
 * Persists unlocked and completed levels in localStorage.
 */
export class ProgressManager {
  /**
   * @param {number} [totalLevels=3]
   */
  constructor(totalLevels = 3) {
    this.totalLevels = totalLevels;
    this.data = this._load();
  }

  _load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { unlockedLevel: 1, completedLevels: [] };
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(this.totalLevels, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      };
    } catch {
      return { unlockedLevel: 1, completedLevels: [] };
    }
  }

  _save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  getUnlockedLevel() {
    return this.data.unlockedLevel;
  }

  isUnlocked(levelNumber) {
    return levelNumber >= 1 && levelNumber <= this.data.unlockedLevel;
  }

  isCompleted(levelNumber) {
    return this.data.completedLevels.includes(levelNumber);
  }

  /**
   * Mark a level as completed and unlock the next level if available.
   * @param {number} levelNumber
   */
  completeLevel(levelNumber) {
    if (!this.data.completedLevels.includes(levelNumber)) {
      this.data.completedLevels.push(levelNumber);
    }
    if (levelNumber >= this.data.unlockedLevel && levelNumber < this.totalLevels) {
      this.data.unlockedLevel = levelNumber + 1;
    }
    this._save();
  }
}
