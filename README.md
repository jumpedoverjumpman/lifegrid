# LIFEGRID // TEMPORAL MATRIX

A monochrome terminal-style interactive lifespan visualizer that maps an 80-year human timeline into **4,160 discrete weekly cells** (80 years × 52 weeks). Built with pure HTML5, CSS3, and vanilla JavaScript with zero external libraries or dependencies.

## Features

- **4,160-Week Interactive Matrix (`80 × 52`):**
  - Distinguishes elapsed weeks, the active current week beacon, custom stamped milestones, and unwritten future weeks.
  - Hovering over any cell inspects the exact age coordinate (`Year / Week`), calendar date range, and attached milestone notes.
- **Interactive Milestone Stamping:**
  - Stamp custom timeline markers (`[EDUCATION]`, `[CAREER]`, `[TRAVEL]`, `[PEAK_GOAL]`) onto any cell with automatic persistence in `localStorage`.
- **CHRONO-DAEMON ASCII Companion:**
  - Animated multi-frame ASCII observer with typewriter telemetry logs that reacts dynamically to birthdate calibration, cell inspection, milestone stamping, and poster exports.
- **Real-Time Temporal Telemetry:**
  - Live count-up metrics tracking weeks lived, weeks remaining, percentage elapsed, weekends left, full moons remaining, and estimated heartbeats.
- **High-Resolution Wallpaper Exporter:**
  - Renders the complete 4,160-week matrix, origin date, and telemetry summary onto an offscreen `1600×2200` canvas and downloads a lossless monochrome `.png` poster.

## Quick Start

1. Clone or download this repository.
2. Open `index.html` directly in any modern browser.

## License

MIT License
