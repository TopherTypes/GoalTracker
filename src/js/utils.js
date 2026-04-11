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
    getLocalStorageUsage
  };
})();

// Export for use in other modules
window.Utils = Utils;
