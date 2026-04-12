# Changelog

All notable changes to the Personal Goal Tracker project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-04-12

### Added
- **Phase 1.3: Habit & Metric Configuration**
  - Complete CRUD operations for habits and metrics
  - Form validation with error messages
  - Create, edit, and delete habits with one-off flag support
  - Create, edit, and delete metrics with one-off flag support
  - Form submission with success/error notifications
  - Dynamic list rendering with inline edit/delete buttons
  - One-off tracking indicator in lists
  - Full integration with localStorage persistence

## [0.1.0] - 2026-04-11

### Added
- Initial project setup and scaffolding
- Project documentation: README.md, AGENT.md, ROADMAP.md
- Single-page application structure (index.html)
- CSS organization: global styles, layout utilities, reusable components
- JavaScript module structure:
  - `storage.js` - localStorage wrapper for data persistence
  - `router.js` - Simple hash-based SPA routing
  - `ui.js` - UI helper functions and components
  - `app.js` - Application initialization and state management
  - `utils.js` - Utility functions (UUID generation, date formatting, validation)
- Page templates (HTML wireframes):
  - Dashboard - Overview of current goals, habits, metrics
  - Goal Management - CRUD operations for goals and milestones
  - Habit & Metric Configuration - Setup and management
  - Weekly PDF Generator - Interface for PDF creation
  - Weekly Data Entry - Form for transcribing weekly data
  - Reviews & Exports - Data export/import and review summaries
  - Settings - Data management and configuration
- Working navigation between all pages
- Responsive wireframe layout (desktop-first)
- Initial data model structure (no persistence yet)

### Roadmap
Four implementation phases outlined:
- **Phase 1: Core MVP** - Data model, localStorage, CRUD, PDF generation
- **Phase 2: Review Integration** - Export/import, stats, review history
- **Phase 3: Polish** - Validation, trends, backup/restore
- **Phase 4: Optimization** - Performance, accessibility, mobile

---

## Version History

### Future Versions (v0.2.0+)
See ROADMAP.md for planned features and implementation phases.
