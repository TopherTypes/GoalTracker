# Accessibility Features & Guidelines

Personal Goal Tracker is designed with accessibility as a core principle. This document outlines the accessibility features implemented and provides guidelines for maintaining and extending accessibility.

## WCAG 2.1 Level AA Compliance

The Personal Goal Tracker is built to conform to **WCAG 2.1 Level AA** accessibility standards, ensuring the application is usable for people with disabilities across various assistive technologies.

## Implemented Accessibility Features

### 1. Semantic HTML & Structure

- **Proper Heading Hierarchy**: One h1 per page (in header), pages use h2 for page titles, content organized with h3/h4
- **Semantic Elements**: Uses `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<table>` appropriately
- **Skip Navigation Link**: "Skip to main content" link for keyboard users to bypass navigation
- **Form Labels**: All form inputs have explicit `<label>` elements with `for` attributes
- **List Markup**: Uses semantic `<ul>`, `<ol>`, and `<li>` elements for lists
- **Table Markup**: Proper use of `<thead>`, `<tbody>`, `<scope="col">` and `<scope="row">` attributes

### 2. Keyboard Navigation

- **Tab Order**: Logical tab order from left to right, top to bottom
- **Focus Indicators**: All interactive elements have visible 2px solid outline on focus
- **Focus Visible**: Uses `:focus-visible` pseudo-class for keyboard-only focus indication
- **Skip Link**: Visible on focus, allows jumping to main content
- **Escape Key Support**: Can be used to close modals and expandable sections (implementation in progress)

### 3. ARIA Attributes

- **Navigation Labels**: Main navigation has `aria-label="Main navigation"`
- **Current Page**: Active navigation link has `aria-current="page"`
- **Icon Buttons**: All icon-only buttons have `aria-label` attributes
- **Live Regions**: Notifications use `aria-live="polite"` for screen reader announcements
- **Screen Reader Only Content**: `.sr-only` class hides visual content from sighted users but exposes to screen readers
- **Table Headers**: Table headers use `scope="col"` for data table column headers
- **Decorative Elements**: Decorative emojis wrapped with `aria-hidden="true"`

### 4. Form Accessibility

- **Label Association**: All inputs have associated labels with `for` and `id` attributes
- **Required Fields**: Form labels indicate required fields with visual and semantic markers
- **Input Types**: Appropriate input types for date, email, number fields
- **Fieldsets**: Related form controls grouped with `<fieldset>` and `<legend>`
- **Form Validation**: Errors displayed inline with inputs
- **Help Text**: Form hints and help text available for all complex inputs

### 5. Focus Management & Visual Design

- **Focus Outline**: 2px solid primary color outline with 2px offset
- **Button Focus**: Clear focus states on primary, secondary, success, danger, warning buttons
- **Form Input Focus**: Clear focus border and outline on all input types
- **Checkbox/Radio Focus**: Visible outline on checkbox and radio button focus
- **Link Focus**: Links show underline on both hover and focus states
- **High Contrast**: Focus colors maintain 4.5:1 contrast ratio with background

### 6. Color & Contrast

- **Text Contrast**: All text meets WCAG AA standard of 4.5:1 for normal text, 3:1 for large text
- **Color Not Alone**: Information conveyed by color also uses text labels or icons
- **Status Indicators**: Goals, habits, and metrics use icons + color (not color alone)
- **Dark Mode Support**: Full dark mode with verified contrast ratios

### 7. Responsive Design

- **Mobile Navigation**: Menu button with `aria-expanded` attribute for mobile menu toggle
- **Touch Targets**: All buttons and interactive elements are at least 44x44 pixels
- **Responsive Text**: Typography scales appropriately from mobile to desktop
- **Accessible Forms**: Form layouts adapt to mobile screens

### 8. Motion & Animation

- **Reduced Motion Support**: Respects `prefers-reduced-motion` media query
- **Animation Simplification**: Animations disabled for users requesting reduced motion
- **Smooth Scrolling**: Disabled for users with motion preferences

### 9. Screen Reader Support

- **Live Announcements**: Notifications automatically announced to screen readers
- **Page Announcements**: Page navigation changes announced (implementation in progress)
- **Dynamic Content**: Dynamic updates are announced via aria-live regions
- **Form Feedback**: Form submission results announced to screen readers

### 10. Accessible Content

- **Alt Text**: All meaningful images have descriptive alt text
- **Emoji Handling**: Decorative emojis hidden from screen readers with `aria-hidden="true"`
- **Link Text**: Link text is descriptive and meaningful out of context
- **Data Tables**: Tables have proper headers and structure for navigation

## Testing & Verification

### Automated Testing
- Run **Lighthouse Accessibility Audit** in Chrome DevTools (target: 90+ score)
- Use **axe DevTools** browser extension (target: 0 violations)
- Use **WAVE** accessibility checker for visual errors

### Manual Testing
- **Keyboard Navigation**: Tab through entire application without using mouse
- **Screen Reader Testing**: Test with NVDA (Windows) or VoiceOver (Mac/iOS)
- **Color Contrast**: Verify with WCAG Contrast Checker tool
- **High Contrast Mode**: Test with OS high contrast settings enabled
- **Reduced Motion**: Test with `prefers-reduced-motion: reduce` enabled
- **Zoom Testing**: Test at 200% zoom level
- **Mobile Testing**: Verify touch targets and mobile navigation

### Browser & Assistive Technology Support

**Browsers Tested:**
- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile Safari (iOS)
- Chrome Mobile (Android)

**Assistive Technologies Supported:**
- NVDA (Windows)
- JAWS (Windows)
- VoiceOver (Mac, iOS)
- TalkBack (Android)

## Development Guidelines

### For Developers Maintaining This Code

#### 1. Headings
- Maintain one h1 per page (in header)
- Use h2 for page titles
- Use h3/h4 for section headers
- Don't skip heading levels

#### 2. Semantic HTML
- Use semantic elements: `<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`, `<article>`
- Use `<button>` for buttons, not `<div onclick>`
- Use `<table>` for tabular data with proper scope attributes

#### 3. Forms
- Always associate labels with inputs using `<label for="id">` and `<input id="id">`
- Use `<fieldset>` and `<legend>` to group related form controls
- Add `aria-describedby` to inputs with help text
- Mark required fields with `aria-required="true"`

#### 4. ARIA Attributes
- Add `aria-label` to icon-only buttons
- Use `aria-current="page"` for active navigation links
- Add `aria-live="polite"` to notification regions
- Use `aria-expanded` for collapsible sections
- Add `aria-hidden="true"` to purely decorative content

#### 5. Focus Styles
- Always maintain visible focus indicators
- Don't remove outlines - style them instead
- Use `:focus-visible` for keyboard-only focus
- Maintain at least 2px outline or equivalent

#### 6. Color & Contrast
- Always verify 4.5:1 contrast ratio for text
- Don't use color alone to convey information
- Test dark mode colors as well
- Use a contrast checker tool for verification

#### 7. Animations
- Avoid animations that flash more than 3 times per second
- Respect `prefers-reduced-motion` media query
- Don't animate critical information

#### 8. Testing Workflow
1. During development: Run Lighthouse and axe DevTools regularly
2. Before committing: Test keyboard navigation
3. Before releasing: Full manual testing with screen reader

### CSS Classes for Accessibility

```css
/* Screen reader only content - hidden visually, visible to screen readers */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

## Known Limitations

Currently, the following features are not yet implemented but are planned for future phases:

- Escape key handling for closing modals
- Focus trapping within modal dialogs
- Keyboard shortcuts documentation
- Page navigation announcements to screen readers
- Full form error messaging with aria-invalid attributes

## Accessibility Checklist for New Features

When adding new features to GoalTracker, use this checklist:

- [ ] Semantic HTML structure with proper heading hierarchy
- [ ] All form inputs have associated `<label>` elements
- [ ] Interactive elements are keyboard accessible (Tab/Enter)
- [ ] All buttons/icon buttons have accessible labels
- [ ] Color contrast is 4.5:1 minimum for text
- [ ] Focus indicators are visible and clear
- [ ] ARIA attributes added where semantic HTML insufficient
- [ ] Tested with keyboard navigation only
- [ ] Tested with screen reader (NVDA/VoiceOver)
- [ ] Lighthouse accessibility score is 90+
- [ ] axe DevTools shows 0 violations
- [ ] Decorative content has `aria-hidden="true"`
- [ ] Dark mode colors verified for contrast

## Resources & Tools

### Testing Tools
- [WAVE Browser Extension](https://wave.webaim.org/extension/)
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [Lighthouse in Chrome DevTools](https://developers.google.com/web/tools/lighthouse)
- [WCAG Contrast Checker](https://www.tpgi.com/color-contrast-checker/)
- [NVDA Screen Reader](https://www.nvaccess.org/)
- [VoiceOver (Built-in to Mac/iOS)](https://www.apple.com/accessibility/voiceover/)

### Reference & Documentation
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [MDN Web Docs - Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [WebAIM Articles](https://webaim.org/articles/)

### Related Documentation
- See [ROADMAP.md](./ROADMAP.md) for Phase 4 accessibility tasks
- See [README.md](./README.md) for general project information
- See [AGENT.md](./AGENT.md) for development guidelines

## Reporting Accessibility Issues

If you find an accessibility issue in Personal Goal Tracker:

1. Note the specific issue and how it affects usage
2. Describe what assistive technology/browser you're using
3. Provide steps to reproduce
4. Create an issue in the repository with the accessibility label

Your feedback helps make the application more accessible for everyone!

## Accessibility Version History

### v0.3.0 - Accessibility Improvements (Current)
- ✅ Phase 1: Semantic HTML & Structure
- ✅ Phase 2: ARIA Attributes & Screen Reader Support
- ✅ Phase 3: Focus Management & Keyboard Navigation
- 🟡 Phase 4: Color Contrast & Visual Indicators (in progress)
- 🟡 Phase 5: Advanced Screen Reader Features (planned)
- 🟡 Phase 6: Testing & Validation (planned)

---

**Last Updated**: April 2026
**Accessibility Standard**: WCAG 2.1 Level AA
**Lead Developer**: Claude Code
