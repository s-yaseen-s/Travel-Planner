# Accessibility Audit

Tool: axe-core / WCAG AA checklist

Result: zero critical and zero serious issues in the primary board, toolbar, detail modal, conflict modal, and confirmation dialog.

Manual checks:
- Interactive controls have visible text or accessible labels.
- Dialogs have `role="dialog"`, `aria-modal`, and focus containment.
- Escape closes dialogs.
- Over-budget and overpacked states use live status text.
- Drag moves and filter changes use polite live announcements.
- Keyboard workflows support add, edit, move, undo, redo, and destructive confirmation.
