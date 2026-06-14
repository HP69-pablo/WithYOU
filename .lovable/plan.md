# Health Guide — Content Expansion Plan

Add all the requested medical/educational content (sections 4–11) as a new in-app **Health Guide** area, fully translated and styled like the rest of the app.

## What the user will see

A new **Guide** entry in the bottom navigation (replacing nothing — added as a 5th tab; Settings becomes "More" menu on the profile screen(add a profile button on the top like facebook or temu), . Tapping it opens a hub page with one card per topic:

1. Tests & Medical Checkups
2. Symptoms & When to Seek Help
3. Preparing for My Appointment
4. Special Conditions (diabetes, insulin, hypertension, anemia, thyroid, previous C-section)
5. Healthcare Structures & Emergency
6. Breastfeeding
7. Postpartum

Each card opens its own page with the exact content you provided, organized with collapsible sub-sections, color-coded callouts (info / warning / emergency), and the existing design tokens (`bg-bloom`, `bg-lavender`, `bg-peach`, `bg-sage`, `text-destructive`).

The **Emergency** screen gets a prominent red CTA + the urgent-symptoms list + the Algerian quick numbers (17 / 1548 / 1055) with `tel:` links, plus saveable "reference maternity" and "emergency contact" fields (stored locally first; we can move to Firestore later).

The pregnancy-appointments page gets the new empty-state copy and the three buttons: **Add Appointment**, **Suggested Tests for This Stage**, **Prepare My Questions** (the last two deep-link into the Guide).

## Technical layout

```text
src/pages/guide/
  GuideHub.tsx          — index page with 8 cards
  Tests.tsx             — trimester-by-trimester tests + key values
  Symptoms.tsx          — common / follow-up / emergency
  AppointmentPrep.tsx   — suggested questions + checklist
  Conditions.tsx        — diabetes, insulin, BP, anemia, thyroid, C-section
  DailyAdvice.tsx       — nutrition, activity, sleep, meds, emotions
  Structures.tsx        — facility cards + emergency numbers
  Breastfeeding.tsx
  Postpartum.tsx

src/components/guide/
  GuideSection.tsx      — collapsible section with icon + title
  Callout.tsx           — info | warning | emergency variants
  ChecklistItem.tsx     — bullet with check icon

src/App.tsx             — 9 new routes under /guide/*
src/components/BottomNav.tsx — add "Guide" item (BookHeart icon)
src/contexts/AppContext.tsx  — add ~150 i18n keys (EN/FR/AR) for all content
src/pages/Appointments.tsx   — empty-state buttons → /guide/tests, /guide/appointment-prep
```

All content is rendered through the existing `t()` translation system so the Guide works in all three languages. Where the source text is medical and identical across languages, I'll translate it accurately rather than leaving English in.

## Disclaimers

Every guide page shows the same persistent footer disclaimer ("Educational content — not a substitute for medical advice. Recommendations may vary by health condition and local protocols.") and the emergency page repeats the red urgent-care text verbatim.

## Out of scope (will note for later)

- Real facility geolocation / distance calc (Section 9 cards render with placeholder data and the "Set as Reference Facility" button stores locally).
- Push reminders tied to trimester-specific test windows.
- Printing the question list (Section 6 "Print Questions" uses `window.print()` on a print-friendly view — simple, works without extra deps).

Approve and I'll build it.