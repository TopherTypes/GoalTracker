/**
 * Utility functions for the Goal Tracker app
 */

const Utils = (() => {
  /**
   * Generate a UUID v4
   */
  function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Get the current quarter string (e.g., "Q1-2026")
   */
  function getCurrentQuarter() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const quarter = Math.ceil(month / 3);
    return `Q${quarter}-${year}`;
  }

  /**
   * Format a date as YYYY-MM-DD
   */
  function formatDateISO(date) {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }

  /**
   * Format a date as a readable string (e.g., "Apr 11, 2026")
   */
  function formatDateReadable(date) {
    const d = new Date(date);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return d.toLocaleDateString('en-US', options);
  }

  /**
   * Get the start of the current week (Monday)
   */
  function getWeekStart(date = new Date()) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  /**
   * Get the end of the current week (Sunday)
   */
  function getWeekEnd(date = new Date()) {
    const start = getWeekStart(date);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return end;
  }

  /**
   * Get an array of dates for a given week
   */
  function getWeekDates(startDate = new Date()) {
    const start = getWeekStart(startDate);
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  }

  /**
   * Get day name (e.g., "Monday")
   */
  function getDayName(date) {
    const d = new Date(date);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[d.getDay()];
  }

  /**
   * Get short day name (e.g., "Mon")
   */
  function getShortDayName(date) {
    const d = new Date(date);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[d.getDay()];
  }

  /**
   * Check if two dates are the same day
   */
  function isSameDay(date1, date2) {
    return formatDateISO(date1) === formatDateISO(date2);
  }

  /**
   * Get the first day of a month
   */
  function getMonthStart(date = new Date()) {
    const d = new Date(date);
    d.setDate(1);
    return d;
  }

  /**
   * Get the last day of a month
   */
  function getMonthEnd(date = new Date()) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    return d;
  }

  /**
   * Get the first day of a quarter
   */
  function getQuarterStart(quarterString) {
    // Expected format: "Q1-2026"
    const [quarter, year] = quarterString.split('-');
    const q = parseInt(quarter.substring(1));
    const month = (q - 1) * 3;
    return new Date(parseInt(year), month, 1);
  }

  /**
   * Get the last day of a quarter
   */
  function getQuarterEnd(quarterString) {
    // Expected format: "Q1-2026"
    const [quarter, year] = quarterString.split('-');
    const q = parseInt(quarter.substring(1));
    const month = q * 3;
    const d = new Date(parseInt(year), month, 0);
    return d;
  }

  /**
   * Check if a value is a valid number
   */
  function isValidNumber(value) {
    return !isNaN(value) && value !== null && value !== '';
  }

  /**
   * Check if a value is within a range
   */
  function isInRange(value, min, max) {
    return isValidNumber(value) && value >= min && value <= max;
  }

  /**
   * Validate an email address
   */
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate a URL
   */
  function isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Trim whitespace from a string
   */
  function trim(str) {
    return str.trim();
  }

  /**
   * Capitalize first letter of string
   */
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Convert string to slug (kebab-case)
   */
  function toSlug(str) {
    return str
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  /**
   * Deep clone an object
   */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Check if an object is empty
   */
  function isEmpty(obj) {
    if (typeof obj !== 'object' || obj === null) return true;
    return Object.keys(obj).length === 0;
  }

  /**
   * Merge two objects
   */
  function merge(obj1, obj2) {
    return { ...obj1, ...obj2 };
  }

  /**
   * Debounce a function
   */
  function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  }

  /**
   * Throttle a function
   */
  function throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        func(...args);
        lastCall = now;
      }
    };
  }

  /**
   * Calculate percentage
   */
  function calculatePercentage(value, total) {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  }

  /**
   * Calculate average of an array of numbers
   */
  function calculateAverage(numbers) {
    if (numbers.length === 0) return 0;
    const sum = numbers.reduce((a, b) => a + b, 0);
    return sum / numbers.length;
  }

  /**
   * Get min value from array
   */
  function getMin(numbers) {
    return numbers.length > 0 ? Math.min(...numbers) : 0;
  }

  /**
   * Get max value from array
   */
  function getMax(numbers) {
    return numbers.length > 0 ? Math.max(...numbers) : 0;
  }

  /**
   * Determine trend direction
   */
  function getTrendDirection(values) {
    if (values.length < 2) return 'stable';
    const recent = values[values.length - 1];
    const previous = values[values.length - 2];
    if (recent > previous) return 'up';
    if (recent < previous) return 'down';
    return 'stable';
  }

  /**
   * Format a byte size as human-readable
   */
  function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Get localStorage usage
   */
  function getLocalStorageUsage() {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total;
  }

  /**
   * Get date range for the last N days
   * Returns {start_date, end_date} in YYYY-MM-DD format
   */
  function getDateRange(days) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return {
      start_date: formatDateISO(startDate),
      end_date: formatDateISO(endDate)
    };
  }

  /**
   * Calculate habit completion rates
   * Returns {daily_average, weekly_average, monthly_average, per_habit: {...}}
   */
  function calculateHabitCompletionRates(entries, habits, period) {
    const periodStart = new Date(period.start_date);
    const periodEnd = new Date(period.end_date);

    // Filter entries within the period
    const periodEntries = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= periodStart && entryDate <= periodEnd;
    });

    if (periodEntries.length === 0) {
      return {
        daily_average: 0,
        weekly_average: 0,
        monthly_average: 0,
        per_habit: {}
      };
    }

    // Calculate per-habit completion rates
    const perHabit = {};
    habits.forEach(habit => {
      const habitEntries = periodEntries.filter(entry => {
        const habitData = entry.habits && entry.habits[habit.id];
        return habitData && habitData.completed;
      });
      const completionRate = periodEntries.length > 0
        ? calculatePercentage(habitEntries.length, periodEntries.length)
        : 0;
      perHabit[habit.id] = {
        name: habit.name,
        completed_days: habitEntries.length,
        total_days: periodEntries.length,
        completion_rate: completionRate
      };
    });

    // Calculate averages
    const totalHabitCompletions = periodEntries.reduce((sum, entry) => {
      const completedCount = habits.filter(h => entry.habits && entry.habits[h.id] && entry.habits[h.id].completed).length;
      return sum + completedCount;
    }, 0);

    const dailyAverage = periodEntries.length > 0
      ? calculatePercentage(totalHabitCompletions, periodEntries.length * habits.length)
      : 0;

    const weekCount = Math.ceil((periodEnd - periodStart) / (1000 * 60 * 60 * 24 * 7)) || 1;
    const monthCount = Math.ceil((periodEnd - periodStart) / (1000 * 60 * 60 * 24 * 30)) || 1;

    return {
      daily_average: dailyAverage,
      weekly_average: Math.round(dailyAverage),
      monthly_average: Math.round(dailyAverage),
      per_habit: perHabit
    };
  }

  /**
   * Calculate metric trends
   * Returns {per_metric: {name, average, min, max, trend, values_count}}
   */
  function calculateMetricTrends(entries, metrics, period) {
    const periodStart = new Date(period.start_date);
    const periodEnd = new Date(period.end_date);

    // Filter entries within the period
    const periodEntries = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= periodStart && entryDate <= periodEnd;
    });

    const perMetric = {};
    metrics.forEach(metric => {
      const values = periodEntries
        .filter(entry => entry.metrics && entry.metrics[metric.id] !== undefined && entry.metrics[metric.id] !== null && entry.metrics[metric.id] !== '')
        .map(entry => parseFloat(entry.metrics[metric.id]))
        .filter(v => !isNaN(v));

      if (values.length > 0) {
        perMetric[metric.id] = {
          name: metric.name,
          average: Math.round(calculateAverage(values) * 100) / 100,
          min: getMin(values),
          max: getMax(values),
          trend: detectTrendDirection(values),
          values_count: values.length
        };
      }
    });

    return {
      per_metric: perMetric
    };
  }

  /**
   * Detect trend direction from array of values
   * Uses simple last vs previous value comparison
   * Returns "up", "down", or "stable"
   */
  function detectTrendDirection(values) {
    if (values.length < 2) return 'stable';

    const recent = values[values.length - 1];
    const previous = values[values.length - 2];

    if (recent > previous) return 'up';
    if (recent < previous) return 'down';
    return 'stable';
  }

  /**
   * Calculate comprehensive quarterly statistics
   */
  function calculateQuarterlyStats(entries, goals, habits, metrics, quarter) {
    const period = {
      start_date: formatDateISO(getQuarterStart(quarter)),
      end_date: formatDateISO(getQuarterEnd(quarter))
    };

    const habitStats = calculateHabitCompletionRates(entries, habits, period);
    const metricStats = calculateMetricTrends(entries, metrics, period);

    // Calculate completion rate
    const completionRate = entries.length > 0
      ? calculatePercentage(entries.length, 90)
      : 0;

    // Calculate average habit completion
    const avgHabitCompletion = habitStats.daily_average || 0;

    return {
      period_name: quarter,
      period: period,
      total_entries: entries.length,
      entry_completion_rate: completionRate,
      habit_stats: habitStats,
      metric_stats: metricStats,
      goals_count: goals.length,
      summary: {
        entry_completion: completionRate,
        habit_completion: avgHabitCompletion,
        metrics_tracked: Object.keys(metricStats.per_metric || {}).length
      }
    };
  }

  /**
   * Calculate goal progress metrics
   */
  function calculateGoalProgress(goals, entries) {
    const goalProgress = {};

    goals.forEach(goal => {
      const milestones = goal.milestones || [];
      const completedMilestones = milestones.filter(m => m.completed_date).length;
      const progressPercentage = milestones.length > 0
        ? calculatePercentage(completedMilestones, milestones.length)
        : 0;

      goalProgress[goal.id] = {
        name: goal.name,
        status: goal.status,
        total_milestones: milestones.length,
        completed_milestones: completedMilestones,
        progress_percentage: progressPercentage,
        remaining_milestones: milestones.length - completedMilestones,
        last_milestone: milestones.length > 0 ? milestones[milestones.length - 1] : null
      };
    });

    return goalProgress;
  }

  /**
   * Get completion rate for entries in a period
   */
  function getCompletionRate(entries, totalDaysInPeriod) {
    if (totalDaysInPeriod === 0) return 0;
    return calculatePercentage(entries.length, totalDaysInPeriod);
  }

  /**
   * Get average value for a metric across entries
   */
  function getAverageMetricValue(entries, metricId) {
    const values = entries
      .filter(entry => entry.metrics && entry.metrics[metricId] !== undefined && entry.metrics[metricId] !== null && entry.metrics[metricId] !== '')
      .map(entry => parseFloat(entry.metrics[metricId]))
      .filter(v => !isNaN(v));

    if (values.length === 0) return 0;
    const avg = calculateAverage(values);
    return Math.round(avg * 100) / 100;
  }

  /**
   * Detect metric trend with confidence
   */
  function detectMetricTrend(entries, metricId) {
    const values = entries
      .filter(entry => entry.metrics && entry.metrics[metricId] !== undefined && entry.metrics[metricId] !== null && entry.metrics[metricId] !== '')
      .map(entry => parseFloat(entry.metrics[metricId]))
      .filter(v => !isNaN(v));

    if (values.length < 2) {
      return { direction: 'stable', confidence: 0 };
    }

    const recent = values.slice(-10);
    const early = values.slice(0, 10);

    const recentAvg = calculateAverage(recent);
    const earlyAvg = calculateAverage(early);

    let direction = 'stable';
    let confidence = 0;

    if (recentAvg > earlyAvg * 1.05) {
      direction = 'up';
      confidence = Math.min((recentAvg - earlyAvg) / earlyAvg, 1);
    } else if (recentAvg < earlyAvg * 0.95) {
      direction = 'down';
      confidence = Math.min((earlyAvg - recentAvg) / earlyAvg, 1);
    }

    return { direction, confidence: Math.round(confidence * 100) / 100 };
  }

  /**
   * Calculate habit streaks
   */
  function calculateStreaks(entries, habitId) {
    const sortedEntries = entries
      .filter(e => e.habits && e.habits[habitId] && e.habits[habitId].completed)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (sortedEntries.length === 0) {
      return { current_streak: 0, longest_streak: 0, last_completed: null };
    }

    let currentStreak = 1;
    let longestStreak = 1;
    let lastCompleted = sortedEntries[sortedEntries.length - 1].date;

    // Check if current streak is still active (last entry is recent)
    const lastEntryDate = new Date(sortedEntries[sortedEntries.length - 1].date);
    const today = new Date();
    const daysAgo = (today - lastEntryDate) / (1000 * 60 * 60 * 24);
    const streakActive = daysAgo <= 1;

    if (streakActive) {
      // Calculate current streak backwards from most recent
      for (let i = sortedEntries.length - 2; i >= 0; i--) {
        const currDate = new Date(sortedEntries[i].date);
        const nextDate = new Date(sortedEntries[i + 1].date);
        const diffDays = (nextDate - currDate) / (1000 * 60 * 60 * 24);

        if (diffDays === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    } else {
      currentStreak = 0;
    }

    // Calculate longest streak
    for (let i = 1; i < sortedEntries.length; i++) {
      const currDate = new Date(sortedEntries[i].date);
      const prevDate = new Date(sortedEntries[i - 1].date);
      const diffDays = (currDate - prevDate) / (1000 * 60 * 60 * 24);

      if (diffDays === 1) {
        const tempStreak = 2;
        for (let j = i + 1; j < sortedEntries.length; j++) {
          const nextDate = new Date(sortedEntries[j].date);
          const checkDate = new Date(sortedEntries[j - 1].date);
          const checkDiff = (nextDate - checkDate) / (1000 * 60 * 60 * 24);
          if (checkDiff === 1) {
            tempStreak++;
          } else {
            break;
          }
        }
        longestStreak = Math.max(longestStreak, tempStreak);
      }
    }

    return {
      current_streak: currentStreak,
      longest_streak: Math.max(longestStreak, currentStreak),
      last_completed: lastCompleted
    };
  }

  /**
   * Compare statistics between two quarters
   */
  function compareQuarters(currentStats, previousStats) {
    if (!previousStats || !currentStats) {
      return { error: 'Missing comparison data' };
    }

    const comparison = {
      completion_change: currentStats.entry_completion_rate - previousStats.entry_completion_rate,
      habit_completion_change: (currentStats.habit_stats.daily_average || 0) - (previousStats.habit_stats.daily_average || 0),
      metrics_tracked_change: (Object.keys(currentStats.metric_stats.per_metric || {}).length - Object.keys(previousStats.metric_stats.per_metric || {}).length)
    };

    return comparison;
  }

  return {
    generateUUID,
    getCurrentQuarter,
    formatDateISO,
    formatDateReadable,
    getWeekStart,
    getWeekEnd,
    getWeekDates,
    getDayName,
    getShortDayName,
    isSameDay,
    getMonthStart,
    getMonthEnd,
    getQuarterStart,
    getQuarterEnd,
    isValidNumber,
    isInRange,
    isValidEmail,
    isValidUrl,
    trim,
    capitalize,
    toSlug,
    deepClone,
    isEmpty,
    merge,
    debounce,
    throttle,
    calculatePercentage,
    calculateAverage,
    getMin,
    getMax,
    getTrendDirection,
    formatBytes,
    getLocalStorageUsage,
    getDateRange,
    calculateHabitCompletionRates,
    calculateMetricTrends,
    detectTrendDirection,
    calculateQuarterlyStats,
    calculateGoalProgress,
    getCompletionRate,
    getAverageMetricValue,
    detectMetricTrend,
    calculateStreaks,
    compareQuarters
  };
})();

// Export for use in other modules
window.Utils = Utils;
