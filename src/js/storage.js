/**
 * Storage module - localStorage wrapper for data persistence
 * Handles CRUD operations for all data types
 */

const Storage = (() => {
  const STORAGE_KEYS = {
    goals: 'goals',
    habits: 'habits',
    metrics: 'metrics',
    daily_entries: 'daily_entries',
    review_summaries: 'review_summaries',
    app_config: 'app_config'
  };

  /**
   * Parse stored JSON, return empty array if not found
   */
  function parse(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error parsing ${key}:`, error);
      return [];
    }
  }

  /**
   * Save data to localStorage
   */
  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Error saving to ${key}:`, error);
      return false;
    }
  }

  /**
   * Load all goals
   */
  function loadGoals() {
    return parse(STORAGE_KEYS.goals);
  }

  /**
   * Save a goal
   */
  function saveGoal(goal) {
    const goals = loadGoals();
    const index = goals.findIndex(g => g.id === goal.id);
    if (index >= 0) {
      goals[index] = goal;
    } else {
      goals.push(goal);
    }
    save(STORAGE_KEYS.goals, goals);
  }

  /**
   * Get a goal by ID
   */
  function getGoal(goalId) {
    const goals = loadGoals();
    return goals.find(g => g.id === goalId);
  }

  /**
   * Delete a goal
   */
  function deleteGoal(goalId) {
    const goals = loadGoals();
    const filtered = goals.filter(g => g.id !== goalId);
    save(STORAGE_KEYS.goals, filtered);
  }

  /**
   * Get active goals for a quarter (with specific status)
   */
  function getActiveGoals(quarter, status = 'active') {
    const goals = loadGoals();
    return goals.filter(g => g.quarter === quarter && g.status === status);
  }

  /**
   * Get all goals for a quarter
   */
  function getGoalsForQuarter(quarter) {
    const goals = loadGoals();
    return goals.filter(g => g.quarter === quarter);
  }

  /**
   * Add a milestone to a goal
   */
  function addMilestone(goalId, milestone) {
    const goal = getGoal(goalId);
    if (!goal) {
      console.error(`Goal with id ${goalId} not found`);
      return false;
    }
    if (!goal.milestones) {
      goal.milestones = [];
    }
    goal.milestones.push(milestone);
    saveGoal(goal);
    return true;
  }

  /**
   * Update a milestone in a goal
   */
  function updateMilestone(goalId, milestoneId, updates) {
    const goal = getGoal(goalId);
    if (!goal || !goal.milestones) {
      console.error(`Goal with id ${goalId} or its milestones not found`);
      return false;
    }
    const index = goal.milestones.findIndex(m => m.id === milestoneId);
    if (index >= 0) {
      goal.milestones[index] = { ...goal.milestones[index], ...updates };
      saveGoal(goal);
      return true;
    }
    return false;
  }

  /**
   * Delete a milestone from a goal
   */
  function deleteMilestone(goalId, milestoneId) {
    const goal = getGoal(goalId);
    if (!goal || !goal.milestones) {
      console.error(`Goal with id ${goalId} or its milestones not found`);
      return false;
    }
    goal.milestones = goal.milestones.filter(m => m.id !== milestoneId);
    saveGoal(goal);
    return true;
  }

  /**
   * Load all habits
   */
  function loadHabits() {
    return parse(STORAGE_KEYS.habits);
  }

  /**
   * Save a habit
   */
  function saveHabit(habit) {
    const habits = loadHabits();
    const index = habits.findIndex(h => h.id === habit.id);
    if (index >= 0) {
      habits[index] = habit;
    } else {
      habits.push(habit);
    }
    save(STORAGE_KEYS.habits, habits);
  }

  /**
   * Get a habit by ID
   */
  function getHabit(habitId) {
    const habits = loadHabits();
    return habits.find(h => h.id === habitId);
  }

  /**
   * Delete a habit
   */
  function deleteHabit(habitId) {
    const habits = loadHabits();
    const filtered = habits.filter(h => h.id !== habitId);
    save(STORAGE_KEYS.habits, filtered);
  }

  /**
   * Get active habits for a quarter
   */
  function getActiveHabits(quarter) {
    const habits = loadHabits();
    return habits.filter(h => h.quarter === quarter && h.active !== false);
  }

  /**
   * Load all metrics
   */
  function loadMetrics() {
    return parse(STORAGE_KEYS.metrics);
  }

  /**
   * Save a metric
   */
  function saveMetric(metric) {
    const metrics = loadMetrics();
    const index = metrics.findIndex(m => m.id === metric.id);
    if (index >= 0) {
      metrics[index] = metric;
    } else {
      metrics.push(metric);
    }
    save(STORAGE_KEYS.metrics, metrics);
  }

  /**
   * Get a metric by ID
   */
  function getMetric(metricId) {
    const metrics = loadMetrics();
    return metrics.find(m => m.id === metricId);
  }

  /**
   * Delete a metric
   */
  function deleteMetric(metricId) {
    const metrics = loadMetrics();
    const filtered = metrics.filter(m => m.id !== metricId);
    save(STORAGE_KEYS.metrics, filtered);
  }

  /**
   * Get active metrics for a quarter
   */
  function getActiveMetrics(quarter) {
    const metrics = loadMetrics();
    return metrics.filter(m => m.quarter === quarter && m.active !== false);
  }

  /**
   * Load all daily entries
   */
  function loadDailyEntries() {
    return parse(STORAGE_KEYS.daily_entries);
  }

  /**
   * Get daily entry by date
   */
  function getDailyEntry(dateString) {
    const entries = loadDailyEntries();
    return entries.find(e => e.date === dateString);
  }

  /**
   * Save a daily entry
   */
  function saveDailyEntry(entry) {
    const entries = loadDailyEntries();
    const index = entries.findIndex(e => e.date === entry.date);
    if (index >= 0) {
      entries[index] = entry;
    } else {
      entries.push(entry);
    }
    save(STORAGE_KEYS.daily_entries, entries);
  }

  /**
   * Get entries for a date range
   */
  function getEntriesForRange(startDate, endDate) {
    const entries = loadDailyEntries();
    return entries.filter(e => {
      const entryDate = new Date(e.date);
      return entryDate >= startDate && entryDate <= endDate;
    });
  }

  /**
   * Delete a daily entry
   */
  function deleteDailyEntry(dateString) {
    const entries = loadDailyEntries();
    const filtered = entries.filter(e => e.date !== dateString);
    save(STORAGE_KEYS.daily_entries, filtered);
  }

  /**
   * Load all review summaries
   */
  function loadReviewSummaries() {
    return parse(STORAGE_KEYS.review_summaries);
  }

  /**
   * Save a review summary
   */
  function saveReviewSummary(review) {
    const reviews = loadReviewSummaries();
    reviews.push(review);
    save(STORAGE_KEYS.review_summaries, reviews);
  }

  /**
   * Delete a review summary
   */
  function deleteReviewSummary(reviewDate) {
    const reviews = loadReviewSummaries();
    const filtered = reviews.filter(r => r.date !== reviewDate);
    save(STORAGE_KEYS.review_summaries, filtered);
  }

  /**
   * Load app configuration
   */
  function loadAppConfig() {
    return parse(STORAGE_KEYS.app_config) || {};
  }

  /**
   * Save app configuration
   */
  function saveAppConfig(config) {
    save(STORAGE_KEYS.app_config, config);
  }

  /**
   * Export all data as JSON
   */
  function exportAllData() {
    return {
      goals: loadGoals(),
      habits: loadHabits(),
      metrics: loadMetrics(),
      daily_entries: loadDailyEntries(),
      review_summaries: loadReviewSummaries(),
      app_config: loadAppConfig(),
      export_date: new Date().toISOString()
    };
  }

  /**
   * Import data from JSON
   * Options: 'merge' or 'replace'
   */
  function importData(data, mode = 'merge') {
    try {
      if (mode === 'replace') {
        clearAll();
      }

      if (data.goals) {
        const existing = loadGoals();
        const goals = mode === 'merge' ? [...existing, ...data.goals] : data.goals;
        save(STORAGE_KEYS.goals, goals);
      }

      if (data.habits) {
        const existing = loadHabits();
        const habits = mode === 'merge' ? [...existing, ...data.habits] : data.habits;
        save(STORAGE_KEYS.habits, habits);
      }

      if (data.metrics) {
        const existing = loadMetrics();
        const metrics = mode === 'merge' ? [...existing, ...data.metrics] : data.metrics;
        save(STORAGE_KEYS.metrics, metrics);
      }

      if (data.daily_entries) {
        const existing = loadDailyEntries();
        const entries = mode === 'merge' ? [...existing, ...data.daily_entries] : data.daily_entries;
        save(STORAGE_KEYS.daily_entries, entries);
      }

      if (data.review_summaries) {
        const existing = loadReviewSummaries();
        const reviews = mode === 'merge' ? [...existing, ...data.review_summaries] : data.review_summaries;
        save(STORAGE_KEYS.review_summaries, reviews);
      }

      if (data.app_config) {
        save(STORAGE_KEYS.app_config, data.app_config);
      }

      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

  /**
   * Clear all data
   */
  function clearAll() {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  /**
   * Get storage usage in bytes
   */
  function getStorageUsage() {
    let total = 0;
    Object.values(STORAGE_KEYS).forEach(key => {
      const item = localStorage.getItem(key);
      if (item) {
        total += item.length + key.length;
      }
    });
    return total;
  }

  /**
   * Check if storage is available
   */
  function isAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get archived goals for a specific quarter
   */
  function getArchivedGoalsForQuarter(quarter) {
    const goals = loadGoals();
    return goals.filter(g => g.quarter === quarter && g.status === 'archived');
  }

  /**
   * Get goals for a quarter with multiple status filters
   */
  function getGoalsForQuarterWithStatus(quarter, statuses) {
    const goals = loadGoals();
    return goals.filter(g => g.quarter === quarter && statuses.includes(g.status));
  }

  /**
   * Get all habits for a quarter
   */
  function getHabitsForQuarter(quarter, includeInactive = false) {
    const habits = loadHabits();
    if (includeInactive) {
      return habits.filter(h => h.quarter === quarter);
    }
    return habits.filter(h => h.quarter === quarter && h.active !== false);
  }

  /**
   * Get all metrics for a quarter
   */
  function getMetricsForQuarter(quarter, includeInactive = false) {
    const metrics = loadMetrics();
    if (includeInactive) {
      return metrics.filter(m => m.quarter === quarter);
    }
    return metrics.filter(m => m.quarter === quarter && m.active !== false);
  }

  /**
   * Get all daily entries for a specific quarter
   */
  function getEntriesForQuarter(quarter) {
    const entries = loadDailyEntries();
    const quarterStart = Utils.getQuarterStart(quarter);
    const quarterEnd = Utils.getQuarterEnd(quarter);

    return entries.filter(e => {
      const entryDate = new Date(e.date);
      return entryDate >= quarterStart && entryDate <= quarterEnd;
    });
  }

  /**
   * Export quarterly data with statistics
   */
  function exportQuarterlyData(quarter, options = {}) {
    const {
      includeArchivedGoals = true,
      includeInactiveItems = false
    } = options;

    // Get quarter boundaries
    const quarterStart = Utils.getQuarterStart(quarter);
    const quarterEnd = Utils.getQuarterEnd(quarter);
    const period = {
      start_date: Utils.formatDateISO(quarterStart),
      end_date: Utils.formatDateISO(quarterEnd)
    };

    // Load all necessary data
    const activeGoals = getGoalsForQuarterWithStatus(quarter, ['active', 'embedding', 'paused']);
    const archivedGoals = includeArchivedGoals ? getArchivedGoalsForQuarter(quarter) : [];
    const allGoals = [...activeGoals, ...archivedGoals];

    const habits = getHabitsForQuarter(quarter, includeInactiveItems);
    const metrics = getMetricsForQuarter(quarter, includeInactiveItems);
    const dailyEntries = getEntriesForQuarter(quarter);

    // Calculate statistics
    const habitStats = Utils.calculateHabitCompletionRates(dailyEntries, habits, period);
    const metricStats = Utils.calculateMetricTrends(dailyEntries, metrics, period);

    // Build export JSON
    const exportData = {
      export_type: 'quarterly',
      export_date: new Date().toISOString(),
      quarter: quarter,
      period: period,
      goals: {
        active_and_in_progress: activeGoals,
        archived: archivedGoals
      },
      habits: habits,
      metrics: metrics,
      daily_entries: dailyEntries,
      stats: {
        completion_rate: Math.round((dailyEntries.length / 90) * 100),
        habit_completion_rates: habitStats,
        metric_trends: metricStats
      }
    };

    return exportData;
  }

  return {
    loadGoals,
    saveGoal,
    getGoal,
    deleteGoal,
    getActiveGoals,
    getGoalsForQuarter,
    addMilestone,
    updateMilestone,
    deleteMilestone,
    loadHabits,
    saveHabit,
    getHabit,
    deleteHabit,
    getActiveHabits,
    loadMetrics,
    saveMetric,
    getMetric,
    deleteMetric,
    getActiveMetrics,
    loadDailyEntries,
    getDailyEntry,
    saveDailyEntry,
    getEntriesForRange,
    deleteDailyEntry,
    loadReviewSummaries,
    saveReviewSummary,
    deleteReviewSummary,
    loadAppConfig,
    saveAppConfig,
    exportAllData,
    importData,
    clearAll,
    getStorageUsage,
    isAvailable,
    getArchivedGoalsForQuarter,
    getGoalsForQuarterWithStatus,
    getHabitsForQuarter,
    getMetricsForQuarter,
    getEntriesForQuarter,
    exportQuarterlyData
  };
})();

// Export for use in other modules
window.Storage = Storage;
