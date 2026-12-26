# Aincrad: Cardinal System (Lumiverse Spindle Extension)

Sword Art Online (Cardinal System + Alicization) x TideTheme (Floating Castle) JavaScript companion extension for Lumiverse.

Pair this extension with the Aincrad: Cardinal Glass v2.0 Dark or Light `.lumitheme` packs for the complete experience.

## Features
- Web Audio Crystalline UI SFX: Zero external audio files. Synthesizes SAO-inspired glass chimes on drawer open/close, hover ticks, message send, and Link Start dive-in, with a live mute switch and volume slider.
- Link Start 5-Sense Dive-In Overlay: Runs once per session with rotating Cardinal rings, rising light pillars, and staggered 5-sense calibration (`TOUCH`, `HEARING`, `TASTE`, `SMELL`, `SIGHT`). Click anywhere or press `Esc` to skip, or replay anytime from the Cardinal Control Center.
- Live Interactive Glass Story Tower: Reads your active chat message history and renders stacked glass shards whose widths scale with message length. Available both inside the Cardinal drawer tab and as an optional draggable floating widget (`ui_panels` permission).
- Single Shared rAF Motion Engine: Smooth 3D mouse-tilt hover on Cardinal panels plus auto-cleaning polygonal glass-shard bursts (strict 650ms expiry + 700ms safety sweep so shards never get stuck).
- Cardinal Control Center Drawer Tab: Live toggles for SFX, volume, Link Start boot, floating Story Tower, 3D tilt, glass-shard FX, and Dark Obsidian / Light Porcelain contrast presets.

## Installation in Lumiverse
1. Create a public GitHub repository and upload the contents of this folder (`spindle.json`, `dist/frontend.js`, `src/frontend.ts`, `README.md`).
2. Update the `github` and `homepage` URLs in `spindle.json` to your repository URL.
3. Open Lumiverse -> Extensions -> Install from GitHub URL, paste your repository URL, and enable `ui_panels` if you want the floating Story Tower widget.

## Inspiration & Credits
- Inspired by SillyTavern-TideTheme (浮城主题) by `360478712scy-gif` and Sword Art Online's Cardinal System UI.
