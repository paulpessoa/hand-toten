**English** | [Português](README.pt-BR.md)

# HandFood: Touchless Self-Service Kiosk

A browser-only prototype of a fast-food ordering kiosk that you operate with hand gestures and your voice: a webcam and a regular monitor instead of a touchscreen totem.

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-0097A7?logo=google&logoColor=white)
![Web Speech API](https://img.shields.io/badge/Web%20Speech%20API-voice%20notes-4285F4?logo=googlechrome&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-Play%20CDN-38B2AC?logo=tailwindcss&logoColor=white)
![No build](https://img.shields.io/badge/build-none-lightgrey)

![HandFood running: product grid, receipt panel, system log and camera feed with the hand cursor](demo-print.png)

## About / Problem

Self-service totems in restaurants are expensive, specialised hardware, and every customer touches the same screen. HandFood explores the opposite approach: move the complexity from hardware to software. A standard monitor and webcam become a gesture-controlled interface, with hand tracking running in the browser through MediaPipe Hands and order notes dictated through the Web Speech API.

It is a prototype: the menu is hard-coded, there is no backend, and the "receipt" is generated in the page.

## Features

- **Pinch-to-click.** MediaPipe Hands tracks one hand. The index fingertip drives a yellow on-screen cursor, and bringing thumb and index finger together triggers a click on whatever is under the cursor.
- **Stable gestures.** Cursor position is smoothed, the pinch uses two thresholds (hysteresis) so it does not flicker, and clicks are debounced (one every 500 ms at most).
- **Visual feedback.** The cursor shrinks and glows on a pinch, a ripple expands at the click point, and the target element pulses.
- **Cart.** Pinch a product to add it, use `+` / `−` to change quantity, pinch a selected product again to remove it after a confirmation modal. Totals update live.
- **Voice notes.** Pinch the microphone to start dictation (`en-US`, continuous, with interim results). The transcript fills the notes field and is attached to the next product you add.
- **Receipt.** "Finalize" shows an order number, line items with notes, and the total in the sidebar. "New Order" clears everything.
- **Persistence.** The cart is saved in `localStorage`, so a page reload does not lose the order.
- **Kiosk details.** System log with timestamped events, mirrored camera preview with a status pill, custom modal instead of `alert`/`confirm`, text selection disabled.
- **Mouse still works.** Gestures call the element's native `click()`, so the same handlers serve mouse and hand input.

## How to use

1. **Activate hand tracking.** Raise your hand in front of the webcam. A yellow cursor follows your index finger.
2. **Navigate.** Move your hand to move the cursor.
3. **Select (pinch).** Bring your thumb and index finger together. The cursor shrinks and pulses white and the element underneath is clicked.
4. **Add / remove.**
   - Pinch a product to add it to the cart.
   - Pinch `+` or `−` to change the quantity.
   - Pinch a selected product to remove it, then confirm in the modal.
5. **Voice note.** Pinch the microphone button (it turns red), say your note, e.g. *"No onions please"*, and pinch it again to stop. The note goes with the next product you add.
6. **Finalize.** Pinch **FINALIZE** to see the receipt, then **New Order** to start over.

## Tech stack

| Layer | Tech | Why |
|---|---|---|
| Hand tracking | [MediaPipe Hands](https://github.com/google-ai-edge/mediapipe) + `camera_utils` (jsDelivr CDN) | 21 hand landmarks per frame in the browser, no server and no install |
| Voice | Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) | Dictation built into Chromium browsers, no API key |
| UI | HTML + Tailwind CSS (Play CDN, config inline in `index.html`) | Fast iteration with utility classes and no build step |
| Custom effects | Plain CSS (`style.css`) | Cursor, ripple and mic animations that utilities don't cover |
| Logic | Vanilla JavaScript (`main.js`) | Small, dependency-free code for modest kiosk hardware |
| State | In-memory array + `localStorage` | Survives reloads without a backend |

## Architecture

```mermaid
flowchart LR
  Cam["Webcam"] --> MP["MediaPipe Hands"]
  MP --> Gesture["Gesture engine (smoothing, pinch)"]
  Gesture --> Hit["Hit test: elementFromPoint + click()"]
  Mouse["Mouse"] --> UI
  Hit --> UI["DOM handlers"]
  Mic["Microphone"] --> Speech["Web Speech API"]
  Speech --> Notes["Notes field"]
  UI --> Cart["Cart state"]
  Notes --> Cart
  Cart --> LS[("localStorage")]
  Cart --> Render["Render grid, summary, receipt"]
```

More diagrams (flows, sequence, state machine, data model) in [docs/architecture.md](docs/architecture.md).

## Getting started

### Prerequisites

- Chrome or Edge (the Web Speech API is not available in Firefox).
- A webcam, and a microphone for voice notes.
- Internet access: Tailwind, MediaPipe (scripts and model files), Google Fonts and the product images load from CDNs.

### Run

There is nothing to install or build.

```bash
git clone https://github.com/paulpessoa/hand-toten.git
cd hand-toten
# Option 1: open index.html directly in Chrome/Edge
# Option 2: serve it locally (camera access needs localhost or HTTPS)
python3 -m http.server 8000   # then open http://localhost:8000
```

Allow camera and microphone access when the browser asks.

### Environment variables, build and tests

None. There is no `package.json`, no build step and no automated test suite.

## Project structure

```
hand-toten/
├── index.html      # Layout, Tailwind config (colors, fonts), CDN scripts
├── main.js         # Products, cart, rendering, speech, hand tracking, boot
├── style.css       # Virtual cursor, ripple, click pulse, mic animation, scrollbar
└── demo-print.png  # Screenshot used in this README
```

## Known limitations

- The category buttons (Burgers, Sides, Beverages) are visual only; the grid always shows all six products.
- The order number is random and nothing is sent anywhere.
- Speech recognition is fixed to `en-US`.

## Documentation

- [Architecture](docs/architecture.md): components, user flows, gesture sequence, state machines and data model.
- [Design system](docs/design-system.md): color tokens, typography, components and accessibility notes.

## License

This repository does not include a license file yet.

## Author

**Paul Pessoa**, Frontend Engineer, Brazil

- GitHub: [@paulpessoa](https://github.com/paulpessoa)
- LinkedIn: [paulmspessoa](https://linkedin.com/in/paulmspessoa)
