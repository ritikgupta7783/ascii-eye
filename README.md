# A Little Portrait — Interactive ASCII

This is a local browser adaptation of [aiwithaarzoo/animated-ASCII-portrait](https://github.com/aiwithaarzoo/animated-ASCII-portrait).

It uses the reference project's full-window canvas approach: photo-derived coloured ASCII, soft cursor spotlight/ripples, breathing, wind-swayed hair, blinking and cursor-following eyes. The original `animated-ascii.js` is downloaded from the upstream MIT-licensed project by `setup.ps1`.

## Why browser, not terminal?
The reference is a browser canvas application. A terminal cannot provide the same smooth full-colour per-character animation, full-screen rendering and reliable pointer coordinates. This version keeps the requested experience and runs locally in Chrome/Edge; no photo is uploaded.

## Setup (Windows PowerShell)

1. Extract this folder.
2. Copy your preferred uploaded photo into the folder and name it `my-photo.jpg`.
3. Open PowerShell in this folder.
4. Run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\setup.ps1
```

You need Node.js installed only for the one-time image embedding step. No Python environment is needed.

Alternatively, if Node.js is already installed:

```powershell
Invoke-WebRequest https://raw.githubusercontent.com/aiwithaarzoo/animated-ASCII-portrait/main/animated-ascii.js -OutFile animated-ascii.js
node tools/embed-photo.js .\my-photo.jpg
```

5. Double-click `index.html` to open it in Chrome or Edge.

## Calibrate the face

- Press `C`.
- Click the centre of the eye on the left of the screen.
- Click the centre of the eye on the right of the screen.
- Click the bottom of the chin.
- Press `D` to inspect the overlay; press it again to hide it.

Calibration is recommended because eye positions differ slightly between the two uploaded photographs.

## Original photo preview and eye tracking

After you choose or drop a photo, a small **Original Photo** preview appears in the top-left corner. Use the − / + control to collapse or expand it. The preview is local to your browser; the photo is not uploaded to a server.

Eye tracking now responds more directly to pointer movement and uses frame-rate-independent smoothing for a steadier, more natural gaze. Press **C** to calibrate the eye positions for the selected photo.

## Controls

| Input | Action |
|---|---|
| Move mouse | Eyes follow; subtle light ripple |
| Click | Ripple |
| `C` | Calibrate eyes and face |
| `D` | Debug overlay |
| `T` | Dark / paper theme |
| `S` | Save current frame as PNG |
| `R` | Replay reveal |
| `Esc` | Cancel calibration |

## Privacy

`my-photo.jpg` and `my-portrait.js` are local files. Keep them out of public GitHub repositories. The app processes the image in your browser.

## Credits and license

The animation engine is based on the MIT-licensed source project linked above. See `LICENSE` for the original license text.


## Creative Studio

The Creative Studio panel adds browser-side controls and optional live-input tools:

- Visual modes: Original, Neon, Cyberpunk, Matrix, Glitch, Monochrome, Dream and Invert.
- Character-density and animation-speed controls, plus portrait scaling.
- Color palette and backdrop presets.
- Two-photo blend: select a second photo and blend it with the currently loaded source.
- Text artwork: create an abstract text-based artwork from a phrase or name.
- Webcam mirror: periodically converts camera snapshots into ASCII; requires camera permission.
- Sound-reactive glow: microphone input modulates the canvas brightness; requires microphone permission.
- Export a PNG artwork or record a short WebM clip where supported.

The camera and microphone features require HTTPS or localhost and explicit browser permission. The webcam mode uses periodic snapshots rather than continuous per-frame video conversion. The two-photo feature creates a blended source image; it is not a frame-by-frame animated morph. The text-art tool creates a typographic artwork, not a semantic portrait of a person's face.

## Creative Studio controls

Use the panel at the top-right on desktop (bottom-right on smaller screens). Collapse it with the − button. Browser permissions are requested only when you activate the relevant webcam or microphone control.

The app remains client-side: selected photos and live media are processed in the browser and are not uploaded to a server by this project.


### 3D rotation and particle reconstruction

- **3D Portrait** provides perspective tilt controls, left/right rotation, auto-rotation and reset. The portrait is rendered as a perspective-transformed canvas plane.
- **Particle FX** samples the current rendered canvas into colored points, gives the points depth and 3D rotation, explodes them outward, and animates them back into their original portrait positions.
- Particle FX temporarily hides the main canvas and restores it after reconstruction. The effect is local to the browser and does not upload the image.
