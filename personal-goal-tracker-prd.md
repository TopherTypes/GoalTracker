# PRD: Personal Goal Tracking System

## Overview
A browser-based goal tracking system with localStorage persistence, designed for quarterly goal-setting, daily habit tracking via PDF templates, and structured reviews with Claude AI.

## Core Workflow

### Quarterly Review (90-min session with Claude)
- User exports quarterly JSON from app
- Conducts structured review conversation in Claude Project
- Claude produces review summary
- User imports summary back into app
- Sets 3-5 goals for next quarter
- Defines milestones for each goal
- Selects 2-3 habits to track daily
- Selects 1-2 metrics to track daily (0-10 scale)

### Weekly Cycle
**Start of week (2 min):**
- Click "Generate Weekly Tracker PDF"
- App produces PDF with pre-filled dates, habits, metrics
- User downloads to Kindle Scribe

**Daily (< 5 min on Kindle Scribe):**
- Check boxes for completed habits
- Rate metrics 0-10
- Optional one-sentence context note

**End of week (10-15 min):**
- Open weekly data entry form
- Transcribe week's data from PDF
- App stores entries, updates completion stats

### Monthly Review (30-min session with Claude)
- Export monthly JSON
- Upload to Claude Project
- Structured conversation reviewing:
  - Habit completion rates
  - Metric trends
  - Milestone progress
  - Goal health
- Claude produces summary
- Import summary, adjust milestones if needed
- Habits/metrics unchanged

## Data Model

### Goals
- `id` (string, UUID)
- `title` (string)
- `description` (string)
- `status` (enum: `active` | `embedding` | `paused` | `archived`)
- `created_date` (ISO 8601 date string)
- `completed_date` (ISO 8601 date string, nullable)
- `milestones` (array of milestone objects)

### Milestones
- `id` (string, UUID)
- `goal_id` (string, references goal)
- `description` (string)
- `target_date` (ISO 8601 date string, nullable)
- `completed` (boolean)
- `completed_date` (ISO 8601 date string, nullable)

### Habits
- `id` (string, UUID)
- `title` (string)
- `description` (string)
- `active_quarter` (string, format: "Q1-2026", "Q2-2026", etc.)
- `is_one_off` (boolean, default: false) - for mid-quarter tracking needs

### Metrics
- `id` (string, UUID)
- `title` (string)
- `description` (string)
- `active_quarter` (string, format: "Q1-2026", "Q2-2026", etc.)
- `is_one_off` (boolean, default: false) - for mid-quarter tracking needs

### Daily Entries
- `date` (ISO 8601 date string, YYYY-MM-DD)
- `habit_completions` (array of objects: `{habit_id: string, completed: boolean}`)
- `metric_values` (array of objects: `{metric_id: string, value: number (0-10)}`)
- `context_note` (string, optional)

### Review Summaries
- `date` (ISO 8601 date string)
- `type` (enum: `monthly` | `quarterly`)
- `summary_text` (string, from Claude)
- `updates_made` (string, user notes on changes)

## Features

### 1. Dashboard
- Current active/embedding goals with progress indicators
- Current habits with week/month/quarter completion rates
- Current metrics with trend sparklines (or simple arrows: ↑ ↓ →)
- Quick action button: "Generate Weekly PDF"
- Quick action button: "Enter Week's Data"
- Visual indicator for missing data entry (warning if previous week not entered)

### 2. Goal Management
- Create/edit/archive goals
- Set goal status (active → embedding → archived workflow)
- Add/edit/complete milestones
- View goal history (archived goals, past quarters)

### 3. Habit & Metric Configuration
- Define active habits for current quarter
- Define active metrics for current quarter
- Add one-off habits/metrics mid-quarter (flagged as temporary)
- View historical habits/metrics from past quarters
- Archive one-off trackers when no longer needed

### 4. Weekly PDF Generator
**Input:** 
- Current date (auto-fills Mon-Sun of current week)
- Option to generate for specific week (date picker)

**Output:** 
Downloadable PDF containing:
- Week of [start date] - [end date] header
- 7-day grid (one row per day)
- Date pre-filled for each day (Day, DD/MM format)
- Habit columns with checkbox (☐) style
- Metric columns with 0-10 scale boxes
- Context note field for each day (ruled line)
- Simple, clean design optimized for Kindle Scribe
- Generated from current active habits/metrics (including any one-off trackers)

**Design specs:**
- Black and white, high contrast
- Clear grid lines
- Legible on e-ink displays
- Suitable for annotation with stylus

### 5. Weekly Data Entry Form
**Features:**
- Select week (dropdown showing recent weeks or date picker)
- Warning if previous week has missing data
- 7-day input grid matching PDF layout exactly
- Checkboxes for habits
- Number inputs (0-10) with validation for metrics
- Text field for context notes
- "Save all" button (saves entire week at once)
- Visual confirmation of saved data
- Ability to edit previously entered weeks

**Validation:**
- Warns if any days in the selected week are missing entries
- Shows which specific days need completion
- Allows partial week entry (acknowledges user might be mid-week)

### 6. JSON Export

**Monthly export includes:**
```json
{
  "export_type": "monthly",
  "export_date": "ISO date",
  "period": {
    "start_date": "ISO date",
    "end_date": "ISO date"
  },
  "current_goals": [...],
  "current_habits": [...],
  "current_metrics": [...],
  "daily_entries": [...], // last 30 days
  "stats": {
    "habit_completion_rates": {
      "daily_average": float,
      "weekly_average": float,
      "monthly_average": float,
      "per_habit": {...}
    },
    "metric_trends": {
      "per_metric": {
        "average": float,
        "min": int,
        "max": int,
        "trend": "up|down|stable"
      }
    }
  },
  "previous_review_summary": {...} // if exists
}
```

**Quarterly export includes:**
- All goals (active, embedding, paused, archived for this quarter)
- All milestones
- Current habits/metrics (including one-offs)
- Last 90 days of daily entries
- Full completion/trend statistics
- Previous quarter's review summary (if exists)
- All monthly summaries from quarter
- Quarter-over-quarter comparison stats (if previous quarter exists)

### 7. Review Summary Import
- Text area to paste Claude's review summary
- Optional text field for user's update notes
- Saves with timestamp and type (monthly/quarterly)
- Displays previous review summaries in chronological order

### 8. Data Management
- **Export all data** as JSON backup (includes everything in localStorage)
- **Import data** from JSON backup (with merge or replace options)
- **Clear all data** (with confirmation dialog and warning)
- Display current data size / localStorage usage

## Technical Specification

### Frontend Stack
- **Core:** Vanilla HTML5/CSS3/JavaScript (ES6+)
- **PDF Generation:** jsPDF library (https://github.com/parallax/jsPDF)
- **Storage:** Browser localStorage API
- **Build:** Single HTML file + embedded CSS/JS (or simple multi-file structure)
- **Deployment:** Static hosting (GitHub Pages, Netlify, or local file)

### Browser Compatibility
- Modern evergreen browsers (Chrome, Firefox, Safari, Edge)
- localStorage support required
- No IE11 support needed

### Data Persistence
- All data stored in localStorage as JSON
- Key structure:
  - `goals`: array of goal objects
  - `habits`: array of habit objects
  - `metrics`: array of metric objects
  - `daily_entries`: array of entry objects
  - `review_summaries`: array of review objects
  - `app_config`: settings/metadata

### Storage Constraints
- localStorage typically allows 5-10MB per origin
- Estimated data size for 2 years: ~500KB-1MB
- No server-side persistence needed
- No cross-device sync required

### Key Constraints
- ✅ Works offline after initial load
- ✅ No backend/server required
- ✅ Single device usage (desktop PC primary)
- ✅ No authentication needed
- ✅ Designed for modern desktop browsers first, mobile-friendly second

## User Experience Principles

### Time Budget Adherence
- Weekly data entry must *feel* quick (10-15 min actual time)
- Dashboard loads instantly
- PDF generation < 2 seconds
- Minimal clicks to common actions

### Visual Hierarchy
- Dashboard prioritizes current quarter's active goals
- Completion rates use color coding (green ≥80%, yellow 50-79%, red <50%)
- Trend indicators are clear and immediate (↑ ↓ → symbols)
- Missing data warnings are prominent but not annoying

### Progressive Disclosure
- Dashboard shows summary, details on click
- Historical data is accessible but not cluttering current view
- Advanced features (data management, one-off trackers) in secondary navigation

### No Feature Bloat
- Resist "nice to have" additions
- Every feature must serve the core workflow
- When in doubt, leave it out (can add in v2 if needed)

## Implementation Phases

### Phase 1: Core MVP
- Basic data model and localStorage persistence
- Goal/milestone/habit/metric CRUD
- Weekly PDF generation (fixed template)
- Weekly data entry form
- Simple dashboard with current quarter overview

### Phase 2: Review Integration
- JSON export (monthly/quarterly)
- Review summary import
- Stats calculation for exports
- Historical view of past reviews

### Phase 3: Polish
- Data validation and warnings
- One-off habit/metric tracking
- Trend visualization (sparklines or simple indicators)
- Data backup/restore
- UX refinements based on real usage

## Open Design Decisions

### Resolved:
1. ✅ PDF template: Fixed design (optimized for Kindle Scribe)
2. ✅ One-off tracking: Supported via `is_one_off` flag on habits/metrics
3. ✅ Missing data validation: Warning during data entry showing specific missing days

### Still to decide during implementation:
- Exact visual design/color scheme for dashboard
- Stats calculation methods (simple averages vs weighted)
- Trend detection algorithm (basic threshold or more sophisticated?)
- PDF layout dimensions (A4? Letter? Custom for Kindle Scribe screen size?)

## Success Criteria

**The system succeeds if:**
1. User completes weekly data entry consistently for 3 months
2. Monthly/quarterly reviews happen on schedule
3. Time budgets are respected (5 min daily, 15 min weekly, 30/90 min reviews)
4. User reports feeling clear on goal progress without feeling overwhelmed
5. System requires zero maintenance (no bugs breaking workflow)

**The system fails if:**
- Weekly data entry feels like a chore (too slow, too complex)
- User abandons it after 4-6 weeks (like previous systems)
- Reviews feel bureaucratic rather than valuable
- Data entry time creeps above budgets

## Future Considerations (Not in Scope for v1)

- Cloud sync for multi-device access
- Mobile app version
- AI-powered insights (pattern detection beyond what Claude reviews provide)
- Integration with calendar for milestone reminders
- Habit streak tracking with gamification
- Collaboration features (accountability partners)
- Export to other formats (CSV, Excel, Notion)

---

**Version:** 1.0  
**Date:** 2026-04-11  
**Author:** Chris (Topher)  
**Status:** Ready for implementation with Claude Code
