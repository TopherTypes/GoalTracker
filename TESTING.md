# Testing Guide - Personal Goal Tracker

## Overview

This document provides comprehensive testing procedures for Personal Goal Tracker, including manual regression tests, automated verification, and cross-browser testing protocols.

## Quick Start Testing

### Regression Test Suite (15 minutes)

Run this suite after any code changes to ensure no regressions.

#### 1. Core Feature Workflow (5 min)
```
[ ] Create new goal with 2 milestones
[ ] Create habit and metric
[ ] Generate PDF → download file exists
[ ] Enter weekly data → saves without errors
[ ] Export quarterly data → JSON valid
[ ] Import review summary
[ ] Navigate all 8 pages → no errors in console
[ ] Data persists after page refresh
```

#### 2. Data Persistence (3 min)
```
[ ] Add goal, habit, metric
[ ] Refresh page (Cmd/Ctrl+R)
[ ] Verify all data still present
[ ] Edit goal, refresh again
[ ] Verify edit persisted
```

#### 3. Mobile Responsiveness (2 min)
```
[ ] Open Chrome DevTools (F12)
[ ] Toggle device emulation (Cmd/Ctrl+Shift+M)
[ ] Set viewport to 320px width
[ ] Navigate all 8 pages
[ ] Verify: no horizontal scroll, buttons clickable, forms usable
```

#### 4. Accessibility Check (2 min)
```
[ ] Reload page, hit Tab key 5-10 times
[ ] Verify focus visible and logical
[ ] Close DevTools, verify skip link appears on Tab
[ ] Try to trigger form validation (submit empty form)
[ ] Verify error message announces to screen reader
```

#### 5. Performance Check (1 min)
```
[ ] Open Lighthouse in DevTools (Lighthouse tab)
[ ] Run Performance audit on current page
[ ] Record score and FCP/LCP metrics
[ ] Verify no regression from previous baseline
```

**Pass Criteria**: All steps complete without errors

---

## Manual Testing Procedures

### Feature Testing Checklist

#### Dashboard Page
```
[ ] Goal count displays current active goals
[ ] Habit count shows configured habits
[ ] Metric count shows configured metrics
[ ] "Generate PDF" button visible and clickable
[ ] "Enter Data" button navigates to data entry
[ ] Missing data warning appears if previous week incomplete
[ ] Recent entries display with dates
```

#### Goals Page
```
[ ] "New Goal" button opens goal form
[ ] Form has fields: Title, Description, Quarter, Status
[ ] Validation shows error for empty required fields
[ ] Save creates goal and closes form
[ ] Edit button shows form with existing data
[ ] Delete button removes goal (with confirmation)
[ ] Milestone add/edit/delete works
[ ] Milestone progress indicator shows percentage
```

#### Habits & Metrics Page
```
[ ] New Habit form works with name, frequency
[ ] New Metric form works with name, scale
[ ] "One-off" checkbox marks as temporary
[ ] Save creates/updates habits/metrics
[ ] Delete removes from quarter
[ ] Current quarter selection works
```

#### PDF Generator
```
[ ] Week selector shows recent weeks
[ ] Current week option pre-selected
[ ] Custom date range works
[ ] PDF generates without errors
[ ] Download saves file with timestamp
[ ] A4 page layout displays correctly
[ ] All habits/metrics included in PDF
[ ] E-ink optimization visible (grayscale colors)
```

#### Data Entry Page
```
[ ] Week selector shows available weeks
[ ] 7-day grid displays for selected week
[ ] Each day shows: habit checkboxes, metric inputs
[ ] Habit complete checkbox toggles visual state
[ ] Metric inputs accept 0-10 scale
[ ] Validation shows errors for out-of-range metrics
[ ] Weekly notes textarea accepts text
[ ] Save button stores week's data
[ ] Previously entered weeks list shows editable entries
```

#### Analytics Page
```
[ ] Quarter selector shows available quarters
[ ] Summary cards display: completion %, habit %, metrics count
[ ] Habits performance table shows:
    [ ] Habit name, completion %, streaks, trend icon, sparkline
[ ] Metrics trends table shows:
    [ ] Metric name, average, min-max, trend icon, sparkline
[ ] Sparklines render correctly with:
    [ ] Correct trend color (green/red/gray)
    [ ] Proper line styling
    [ ] Responsive sizing
[ ] Quarter comparison shows 90-day stats
[ ] Export buttons generate downloadable files
```

#### Reviews Page
```
[ ] Review import form accepts JSON/text input
[ ] Save stores review with timestamp
[ ] Review history displays in chronological order
[ ] Delete removes individual reviews
[ ] Reviews display with dates and content
```

#### Settings Page
```
[ ] Dark mode toggle works
[ ] Theme persists after refresh
[ ] Backup button downloads JSON file
[ ] Restore file input accepts JSON
[ ] Restore with merge option preserves existing data
[ ] Restore with replace option overwrites
[ ] Clear data shows confirmation dialog
[ ] Data validation status displays
[ ] Storage usage shows estimate
```

#### Navigation & Routing
```
[ ] All nav links navigate to correct pages
[ ] Mobile menu opens/closes correctly
[ ] Mobile menu closes on page navigation
[ ] Back/forward browser buttons work
[ ] Direct URL hash navigation works
[ ] Skip link jumps to main content
[ ] Active nav link highlighted
```

---

## Automated Testing

### Browser Console Checks

Open DevTools Console (F12) and verify:

```javascript
// Should return 0 (no console.log or console.warn)
console.log('test log');
console.warn('test warn');

// Check for errors (should be minimal)
// View browser console for any red errors

// Verify app is loaded
console.log(window.App); // Should return App object
console.log(window.Router); // Should return Router object
console.log(window.Storage); // Should return Storage object
console.log(window.UI); // Should return UI object
console.log(window.Utils); // Should return Utils object
```

### Lighthouse Audit

1. Open Chrome DevTools (F12)
2. Go to "Lighthouse" tab
3. Select "Performance", "Accessibility", "Best Practices"
4. Click "Analyze page load"
5. Record scores:
   - Performance: target 85+
   - Accessibility: target 95+
   - Best Practices: target 90+

### Accessibility Audit Tools

#### Using axe DevTools
1. Install axe DevTools Chrome extension
2. Open on any page, click "Scan ALL of my page"
3. Verify 0 violations (red issues)
4. Note any yellow warnings

#### Using WAVE
1. Install WAVE WebAIM extension
2. Open on any page, click WAVE icon
3. Verify no red error markers
4. Check for contrast warnings (yellow)

#### Manual Screen Reader Testing
1. Windows: NVDA (free download)
2. macOS: VoiceOver (built-in, Cmd+F5)
3. Test: Goal creation workflow without mouse

---

## Cross-Browser Testing Matrix

### Desktop Browsers

| Browser | Version | Windows | macOS | Linux | Pass/Fail |
|---------|---------|---------|-------|-------|-----------|
| Chrome | 90+ | ✓ | ✓ | ✓ | PASS |
| Firefox | 88+ | ✓ | ✓ | ✓ | PASS |
| Safari | 14+ | - | ✓ | - | PASS |
| Edge | 90+ | ✓ | ✓ | - | PASS |

### Mobile Browsers

| Browser | Platform | Version | Pass/Fail |
|---------|----------|---------|-----------|
| Safari | iOS | 11+ | PASS |
| Chrome | Android | 5+ | PASS |
| Firefox | Android | 5+ | PASS |

### Test on Each Browser

```
[ ] Page loads without errors
[ ] All navigation links work
[ ] Forms submit successfully
[ ] Data persists (localStorage)
[ ] PDF generation works
[ ] Mobile layout responsive (if testing mobile)
[ ] Touch targets adequate size
[ ] No visual glitches or rendering issues
```

---

## Performance Testing

### Baseline Metrics (Target v1.0)

```
First Contentful Paint (FCP): < 1.5s
Largest Contentful Paint (LCP): < 2.5s
Cumulative Layout Shift (CLS): < 0.1
Total Blocking Time (TBT): < 200ms
Time to Interactive (TTI): < 3.5s
Performance Score: 85+
```

### How to Measure

1. Clear browser cache
2. Open DevTools (F12)
3. Go to Performance tab
4. Click record circle to start recording
5. Reload page
6. Stop recording after page loads
7. Review metrics in summary

---

## Data Testing

### Test Data Creation

Create sample data to test with:

```javascript
// In browser console, run this to populate test data
const testData = {
  goals: [
    { id: 'g1', title: 'Learn JavaScript', description: 'Complete JS fundamentals', quarter: 'Q2 2026', status: 'active' }
  ],
  habits: [
    { id: 'h1', name: 'Daily Exercise', frequency: 'daily', quarter: 'Q2 2026', active: true }
  ],
  metrics: [
    { id: 'm1', name: 'Weight (lbs)', scale: '150-200', quarter: 'Q2 2026', active: true }
  ]
};

// Data would normally be saved via UI, but you can manually create in DevTools Storage
```

### Edge Cases to Test

```
[ ] Empty goal list → dashboard shows "no goals"
[ ] Zero habits → analytics shows "no habits tracked"
[ ] Single metric value → sparkline renders single point
[ ] Missing week data → warning appears on dashboard
[ ] Very large goal title → doesn't break layout
[ ] Very long metric values → displays correctly
[ ] Date in future → handled gracefully
[ ] localStorage full → shows appropriate error
```

---

## Keyboard Navigation Testing

Verify keyboard accessibility:

```
[ ] Tab through all pages - logical order
[ ] Shift+Tab goes backward through elements
[ ] Enter/Space activates buttons
[ ] Enter submits forms
[ ] Escape closes modals/dialogs
[ ] Focus outline visible on all interactive elements
[ ] Focus doesn't trap in any section
[ ] Skip link appears on first Tab press
[ ] Mobile menu opens with keyboard
```

---

## Mobile Testing Checklist

### Device Testing (if available)

- [ ] Test on iPhone (current generation)
- [ ] Test on Android phone (Samsung/Pixel)
- [ ] Test on tablet (iPad/Android tablet)

### Touch Interaction

```
[ ] All buttons easily tappable (44x44px minimum)
[ ] Hover states don't interfere with touch
[ ] Form inputs easily selectable
[ ] Menu opens on tap
[ ] PDF generation works on mobile
[ ] Data entry form responsive
```

### Viewport Sizes to Test

- [ ] 320px (small phone)
- [ ] 375px (standard phone)
- [ ] 768px (tablet)
- [ ] 1024px (large tablet)
- [ ] 1440px (desktop)

---

## Regression Test Frequency

- **Before each release**: Full test suite
- **After any code change**: Quick regression tests (15 min)
- **After dependency updates**: Full cross-browser tests
- **Before pushing to production**: All tests must pass

---

## Test Results Template

```
Test Date: ________
Tester: ________
Version: ________
Browser(s): ________

Regression Tests:
[ ] Core features (PASS/FAIL)
[ ] Data persistence (PASS/FAIL)
[ ] Mobile responsiveness (PASS/FAIL)
[ ] Accessibility (PASS/FAIL)
[ ] Performance (PASS/FAIL)

Cross-browser:
[ ] Chrome (PASS/FAIL)
[ ] Firefox (PASS/FAIL)
[ ] Safari (PASS/FAIL)
[ ] Edge (PASS/FAIL)
[ ] Mobile (PASS/FAIL)

Issues Found: ________
Overall Result: PASS / FAIL
```

---

## Known Issues & Limitations

- Single browser instance (no multi-device sync)
- PDF export basic layout (designed for e-ink)
- localStorage limited to ~5-10MB
- No cloud backup (manual export recommended)

## Support

For issues or questions, refer to:
- README.md - Feature overview
- ACCESSIBILITY.md - Accessibility details
- RELEASE-NOTES-v1.0.0.md - Feature list
