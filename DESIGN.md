---
name: Polariscope
references: [apple (restraint baseline), linear.app (dark product canvas, segmented controls)]
colors: {field: "#0a1020", surface: "#111a2e", surface-2: "#1a2540", hair: "#26334f", ink: "#eaf0fa", ink-2: "#9dabc4", accent: "#4c9bff", orange: "#ff8a3d", sigma: "#ff8a3d", tau: "#6cb8ff", eps2: "#a8d1ff", danger: "#ff7a85", ok: "#7be0a5"}
type: {sans: Geist, mono: Geist Mono, sizes: [12, 13, 15, 20, 28]}
space: [4, 8, 12, 16, 24, 32, 48]
radius: [6, 10, 16]
---

## Overview
A one-screen workbench for an engineer, not a course page. Dark because a polariscope is viewed in a dark field: the dark is the subject, not a theme. The one bold thing is the element tinted with its real fringe colour; everything else stays quiet.

## Colors
Orange and blue on a deep navy field (owner's choice). Blue accent is only for actions and focus; orange marks identity (unit eyebrow, active tab underline, logo dot) and the orange-to-blue hairline under the bar. Figure colours carry meaning: sigma (orange) for normal stress and principal points, tau (blue) for shear, eps2 (pale blue) for the second principal direction. A small Kenya flag sits in the top-right corner of the bar; the identity band under the bar carries the unit, name, reg. number and date. The element's fill comes from fringe.js, never from the palette.

## Typography
Geist for UI text, Geist Mono for numbers and figure labels (tabular alignment). One headline per mode, 28 px, weight 600, tight tracking.

## Layout
Desktop: inputs rail 280 px | Mohr's circle (fluid) | polariscope + readouts 340 px. Under 1180 px the side column drops below. Under 760 px everything stacks with the circle first.

## Elevation and shapes
No shadows. Depth comes from surface steps (field → surface → surface-2) and a frosted sticky bar. Radius 6 for controls, 10 for segmented tracks, 16 for the polariscope window.

## Do's and don'ts
- Do keep numbers in mono and right-aligned.
- Do keep every interactive thing at 36 px or taller, with a visible focus ring.
- Don't use the accent in figures.
- Don't add cards around the inputs or readouts: hairlines are enough.
