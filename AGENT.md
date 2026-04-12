# AGENT.md - Claude Code Development Guide

This guide is for developers working on the Personal Goal Tracker using Claude Code.

## Project Overview

Personal Goal Tracker is a browser-based goal management system with localStorage persistence. It enables quarterly goal-setting, weekly habit tracking via e-ink PDFs, monthly reviews, and integration with Claude AI for insights.

See `README.md` for feature overview and `personal-goal-tracker-prd.md` for complete requirements.

## Development Setup

### Branch Strategy
- Develop on your assigned feature branch (e.g., `claude/setup-project-base-0VBqn`)
- Push changes to your feature branch regularly
- Pull requests are created by the project lead (do not create PRs without explicit instruction)

### Running the App Locally

#### Method 1: Simple HTTP Server (Recommended)
```bash
cd /path/to/goaltracker
# Python 3
python -m http.server 8000

# Node.js
npx http-server
```
Then visit `http://localhost:8000` in your browser.

#### Method 2: Direct File Access
Open `index.html` directly in your browser using the `file://` protocol. This works but may have issues with CORS for certain features later.

### Testing & Debugging

#### Browser DevTools
1. Open DevTools (F12 or Cmd+Option+I)
2. **Console** - Check for JavaScript errors and test in the console
3. **Application** - Check localStorage under "Storage" tab
4. **Network** - Monitor any future API calls

#### Testing Checklist
- [ ] Navigation between all pages works
- [ ] No console errors
- [ ] localStorage is accessible and persistent
- [ ] Responsive layout on different browser widths
- [ ] Forms render correctly
- [ ] Page transitions are smooth

## Code Organization

### Architecture: Single-Page Application (SPA)

The app uses a simple client-side routing pattern with vanilla JavaScript:
```
User clicks link → Router detects hash change → UI loads page template
```

### Folder Structure
```
src/
├── css/
│   ├── styles.css       # Global styles, colors, typography
│   ├── layout.css       # Responsive grid/flexbox layouts
│   └── components.css   # Reusable component styles
├── js/
│   ├── app.js          # Main app initialization
│   ├── storage.js      # localStorage wrapper (CRUD for all data types)
│   ├── router.js       # Hash-based SPA routing
│   ├── ui.js           # UI helper functions
│   └── utils.js        # Utility functions (dates, UUIDs, etc.)
└── pages/
    ├── dashboard.html
    ├── goals.html
    ├── habits-metrics.html
    ├── pdf-generator.html
    ├── data-entry.html
    ├── reviews.html
    └── settings.html
```

### Module Patterns

Each JS module follows this pattern:
```javascript
// Define module
const ModuleName = (() => {
  // Private variables and functions
  
  // Public API
  return {
    method1() { ... },
    method2() { ... }
  };
})();

// Export for use in other modules
window.ModuleName = ModuleName;
```

### Data Flow
1. **Storage** - All data lives in localStorage (via `storage.js`)
2. **App State** - `app.js` manages current state (current goal, active filters, etc.)
3. **Router** - `router.js` detects page changes and loads templates
4. **UI** - Page templates are loaded dynamically; `ui.js` helps manipulate the DOM
5. **Utils** - `utils.js` provides helpers like date formatting and UUID generation

## Implementation Phases

See `ROADMAP.md` for detailed breakdown. Quick overview:

### Phase 1: Core MVP (Current)
- [ ] Data model with localStorage persistence
- [ ] Goal/milestone CRUD
- [ ] Habit and metric configuration
- [ ] Dashboard overview
- [ ] Weekly data entry form
- [ ] PDF generation (using jsPDF library)

### Phase 2: Review Integration
- [ ] JSON export/import
- [ ] Stats calculation
- [ ] Review summary management
- [ ] Data validation and warnings

### Phase 3: Polish
- [ ] One-off habit/metric tracking
- [ ] Trend visualization
- [ ] Backup/restore features
- [ ] UX refinements

### Phase 4: Optimization
- [ ] Performance improvements
- [ ] Accessibility (a11y)
- [ ] Mobile responsiveness
- [ ] User feedback implementation

## Common Tasks

### Adding a New Page
1. Create `src/pages/new-page.html` with the page template
2. Add a navigation link in `index.html`
3. Add route handler in `router.js` if needed
4. Import page HTML when navigating
5. Add styles to CSS files as needed

### Working with localStorage
```javascript
// Use the Storage module from storage.js
Storage.saveGoal(goalObject);
const goals = Storage.loadGoals();
Storage.deleteGoal(goalId);
Storage.clear(); // WARNING: deletes everything
```

### Adding a Utility Function
Add to `utils.js` and export via window object:
```javascript
const Utils = (() => {
  return {
    generateUUID() { ... }
  };
})();
window.Utils = Utils;
```

## Code Standards

### File Organization
- One responsibility per file
- Keep functions focused and testable
- Use descriptive variable/function names

### Naming Conventions
- **Variables**: camelCase (`currentGoalId`, `isActive`)
- **Functions**: camelCase (`createGoal()`, `formatDate()`)
- **CSS classes**: kebab-case (`.goal-card`, `.active-goal`)
- **IDs**: kebab-case or descriptive (e.g., `#goal-list`, `#metric-input`)

### Comments
- Comment *why*, not what
- Keep comments brief and up-to-date
- Remove commented-out code before committing

### No External Dependencies (for now)
- Vanilla HTML5/CSS3/JavaScript (ES6+)
- jsPDF will be added later via CDN for PDF generation
- No npm packages, no build step needed

## Debugging Tips

### Issue: Page not loading
- Check browser console for JavaScript errors
- Verify `index.html` is in the correct location
- Check that page template HTML is being loaded

### Issue: Data not persisting
- Open DevTools → Application → localStorage
- Verify keys are being set
- Check that `storage.js` is properly loading data

### Issue: Navigation not working
- Check hash in URL (should be `#page-name`)
- Verify `router.js` has route handler
- Check console for any router errors

### Issue: Styles not applying
- Verify CSS file is linked in `index.html`
- Check CSS class names match HTML
- Use DevTools Element Inspector to debug styles

## Testing Data

For manual testing, create sample data:
```javascript
// In browser console:
const testGoal = {
  id: 'goal-1',
  title: 'Learn JavaScript',
  description: 'Master ES6+ features',
  status: 'active',
  created_date: '2026-01-01',
  milestones: []
};
Storage.saveGoal(testGoal);
```

## Commit Messages

Follow this format:
```
[Type] Brief description

- Detail 1
- Detail 2

Related to: [Phase X, feature area]
```

Types: `[Feature]`, `[Fix]`, `[Docs]`, `[Refactor]`, `[Test]`

Example:
```
[Feature] Add goal creation form

- Create goal CRUD in storage.js
- Add form validation
- Wire up submit button in goals.html
- Add success message

Related to: Phase 1 - Core MVP
```

## When Stuck

1. **Check the PRD** - `personal-goal-tracker-prd.md` has all requirements
2. **Check ROADMAP** - `ROADMAP.md` outlines phases and priorities
3. **Check existing code** - Look for similar patterns already implemented
4. **Check browser DevTools** - Inspect elements, check console
5. **Ask for clarification** - Don't guess about requirements

## Resources

- **PRD**: `personal-goal-tracker-prd.md` - Complete requirements and data model
- **Roadmap**: `ROADMAP.md` - Implementation phases and priorities
- **README**: `README.md` - Quick start and feature overview
- **jsPDF Docs** (for Phase 1): https://github.com/parallax/jsPDF
- **MDN Web Docs**: https://developer.mozilla.org (for HTML/CSS/JS reference)

## Next Steps

1. Read `personal-goal-tracker-prd.md` thoroughly (if not already done)
2. Review `ROADMAP.md` to understand phases
3. Open the app in your browser and test the wireframe
4. Start Phase 1 implementation as assigned

---

**Happy coding!** 🚀

If you have questions about the development process, architecture, or specific features, check the PRD first, then ask for clarification.
