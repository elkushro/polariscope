---
name: Polariscope
references: [apple (restraint baseline), linear.app (dark product canvas, segmented controls)]
colors: {field: "#0d0f14", surface: "#151922", surface-2: "#1c2130", hair: "#2a3040", ink: "#e9ebf1", ink-2: "#9aa3b5", accent: "#8e9bff", sigma: "#ff9f7a", tau: "#5fd4c6", eps2: "#8ec5ff", danger: "#ff7a85", ok: "#7be0a5"}
type: {sans: Geist, mono: Geist Mono, sizes: [12, 13, 15, 20, 28]}
space: [4, 8, 12, 16, 24, 32, 48]
radius: [6, 10, 16]
---

## Overview
A one-screen workbench for an engineer, not a course page. Dark because a polariscope is viewed in a dark field: the dark is the subject, not a theme. The one bold thing is the element tinted with its real fringe colour; everything else stays quiet.

## Colors
Accent lavender is only for actions and focus. Figure colours carry meaning: sigma (warm) for normal stress and principal points, tau (teal) for shear, eps2 (sky) for the second principal direction. The element's fill comes from fringe.js, never from the palette.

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
