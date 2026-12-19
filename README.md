# SAPULPA // Open World

A browser-based 3D exploration game inspired by Sapulpa, Oklahoma.

## Play it
This is a static site. Enable **GitHub Pages** in the repository settings:
1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then Save.
4. Wait for the Pages URL to appear.

## Controls
- **W/A/S/D** or arrow keys: move
- **Mouse**: look around (click the world to capture the mouse)
- **Shift**: sprint
- **Space**: jump
- **Esc**: release mouse

## About the map
The scene includes a procedural town layout and attempts to load OpenStreetMap building footprints around downtown Sapulpa at runtime through the public Overpass API. If the service is unavailable, the procedural scene remains playable. This is an interpretive game environment, not a survey-accurate reconstruction.

## Technology
Three.js (loaded from jsDelivr), OpenStreetMap data, HTML/CSS/JavaScript.
