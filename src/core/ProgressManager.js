const STORAGE_KEY = 'ceramic_aperture_progress_v1';

/**
 * Persists unlocked levels, completed levels, and earned stars (1-3) in localStorage.
 */
export class ProgressManager {
  /**
   * @param {number} [totalLevels=10]
   */
  constructor(totalLevels = 10) {
    this.totalLevels = totalLevels;
    this.data = this._load();
  }

  _load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { unlockedLevel: 1, completedLevels: [], stars: {} };
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.max(1, Math.min(this.totalLevels, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
      };
    } catch {
      return { unlockedLevel: 1, completedLevels: [], stars: {} };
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

  getStars(levelNumber) {
    return Number(this.data.stars[levelNumber]) || 0;
  }

  /**
   * Mark a level as completed, record best star count, and unlock the next level.
   * @param {number} levelNumber
   * @param {number} [earnedStars=3]
   */
  completeLevel(levelNumber, earnedStars = 3) {
    if (!this.data.completedLevels.includes(levelNumber)) {
      this.data.completedLevels.push(levelNumber);
    }
    const clampedStars = Math.max(1, Math.min(3, earnedStars));
    this.data.stars[levelNumber] = Math.max(this.getStars(levelNumber), clampedStars);

    if (levelNumber >= this.data.unlockedLevel && levelNumber < this.totalLevels) {
      this.data.unlockedLevel = levelNumber + 1;
    }
    this._save();
  }
}
