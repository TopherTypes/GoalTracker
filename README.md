# Personal Goal Tracker

A browser-based goal tracking system with localStorage persistence, designed for quarterly goal-setting, daily habit tracking via PDF templates, and structured reviews with Claude AI.

## Features

### Core Workflow
- **Quarterly Reviews** (90 min) - Deep dive review sessions with Claude AI
- **Weekly Cycles** - Generate PDF trackers, transcribe data, sync with e-ink devices
- **Monthly Reviews** (30 min) - Monthly check-ins with Claude AI  
- **Daily Tracking** - Quick habit checks and metric ratings (< 5 min)

### Key Capabilities
- 📊 **Dashboard** - Current goals, habits, metrics at a glance
- 🎯 **Goal Management** - Create, track, and complete quarterly goals with milestones
- 📋 **Habit & Metric Configuration** - Define what to track each quarter
- 📄 **Weekly PDF Generator** - Create printable trackers for Kindle Scribe
- 📝 **Data Entry Form** - Transcribe weekly data from your PDF
- 📈 **Reviews & Export** - Export data for Claude analysis, import summaries
- 💾 **Data Management** - Backup, restore, and manage all your data

### Technical Highlights
- **Offline-first** - Works completely offline after initial load
- **No backend** - All data stored in browser localStorage
- **Privacy-focused** - Your data never leaves your device
- **Vanilla JS** - No build step, no dependencies (except jsPDF for PDFs)

## Quick Start

### Running Locally
1. Clone this repository
2. Open `index.html` in your browser (or run a simple HTTP server)
3. Start by creating your first goals
4. Configure habits and metrics for the current quarter
5. Generate your first weekly PDF

### Using with a Simple HTTP Server
```bash
# Python 3
python -m http.server 8000

# Or Node.js
npx http-server
```

Then visit `http://localhost:8000` in your browser.

## Project Structure

```
goaltracker/
├── README.md              # This file
├── CHANGELOG.md           # Version history
├── AGENT.md              # Development guide for Claude Code
├── ROADMAP.md            # Implementation phases
├── index.html            # Main entry point (single-page app)
├── personal-goal-tracker-prd.md  # Full product requirements
└── src/
    ├── css/              # Stylesheets
    ├── js/               # JavaScript modules
    ├── pages/            # Page templates
    └── assets/           # Images and icons (future)
```

## Development Guide

For Claude Code developers, see [AGENT.md](./AGENT.md) for:
- How to work on this project with Claude Code
- Development branch strategy
- Testing and debugging
- Code organization patterns

## Current Status (v0.2.0)

**Phase 1: Core MVP** - 85% Complete

| Feature | Status |
|---------|--------|
| Data Model & Persistence | ✅ Complete |
| Goal Management | ✅ Complete |
| Habit & Metric Configuration | ✅ Complete |
| Dashboard | ✅ Complete |
| Navigation & UI | ✅ Complete |
| Weekly Data Entry Form | 🟡 70% (UI done, handlers pending) |
| Weekly PDF Generation | 🟡 40% (template done, jsPDF pending) |

**Phases 2-4**: Not started

See [ROADMAP.md](./ROADMAP.md) for detailed implementation status and [CHANGELOG.md](./CHANGELOG.md) for what's been completed.

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the implementation plan with four phases:

1. **Phase 1: Core MVP** - Data model, CRUD operations, basic dashboard, PDF generation
2. **Phase 2: Review Integration** - Export/import, stats calculation, review history
3. **Phase 3: Polish** - Validation, trend visualization, data backup/restore
4. **Phase 4: Optimization** - Performance, accessibility, mobile refinements

## Data Model

The app uses localStorage to persist:
- **Goals** - Quarterly goals with milestones and status tracking
- **Habits** - Daily habits to track (checked off on weekly PDFs)
- **Metrics** - Values to track on 0-10 scale
- **Daily Entries** - Daily habit completions and metric ratings
- **Review Summaries** - Monthly and quarterly Claude reviews

See `personal-goal-tracker-prd.md` for detailed data schema.

## Browser Support

- Modern evergreen browsers: Chrome, Firefox, Safari, Edge
- Requires localStorage support
- Desktop-first, mobile-friendly

## Time Budgets

The system is designed with time efficiency in mind:
- **Daily**: < 5 minutes on e-ink device (checking habits, rating metrics)
- **Weekly**: 2 min setup + 15 min data entry = 17 min total
- **Monthly**: 30 minutes with Claude AI
- **Quarterly**: 90 minutes with Claude AI

## Privacy & Data

- ✅ **100% offline** - No cloud sync, no server backend
- ✅ **Single device** - Designed for personal desktop use
- ✅ **No authentication** - No accounts or logins needed
- ✅ **Full control** - Export/backup all data as JSON anytime

## Success Criteria

The system succeeds when:
1. Weekly data entry is consistent for 3+ months
2. Monthly/quarterly reviews happen on schedule
3. Time budgets are respected (5 min daily, 15 min weekly, 30/90 min reviews)
4. You feel clear on goal progress without overwhelm
5. System requires zero maintenance

## Future Considerations (Not in Scope for v1)

- Cloud sync for multi-device access
- Mobile app version
- AI-powered insights beyond Claude reviews
- Calendar integration for milestone reminders
- Habit streaks with gamification
- Collaboration/accountability features
- Export to CSV, Excel, Notion

## License

MIT (add license file if needed)

## Questions?

See the full PRD at `personal-goal-tracker-prd.md` or check the AGENT.md for development questions.
