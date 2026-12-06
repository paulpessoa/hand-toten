# System design: HandFood

## Problem and user

A person standing in front of a kiosk screen builds a food order without touching it, using hand gestures and optionally voice notes. This repository is a front-end prototype of that interaction.

## End-to-end flow

```mermaid
flowchart LR
  U[Person] -->|hand| CAM[Webcam]
  CAM --> MP[MediaPipe Hands<br/>in the browser]
  MP -->|landmarks| JS[main.js]
  U -->|voice| SR[Web Speech API]
  SR -->|text| JS
  JS --> DOM[Page]
  JS <--> LS[(localStorage: cart)]
  CDN[jsDelivr, Tailwind CDN,<br/>Google Fonts, Unsplash] --> DOM
```

One action, adding a product with a pinch:

1. `camera_utils` sends each video frame to `hands.send`.
2. `onResults` takes landmark 8 (index tip), mirrors the X axis and smooths the cursor position (factor 0.3).
3. If the distance to landmark 4 (thumb tip) drops below 0.04, a pinch starts. It ends only at 0.06 or more, and clicks are at least 500 ms apart.
4. `performClick` finds the element under the cursor with `document.elementFromPoint` and calls `click()` on it.
5. The delegated handler on the product grid adds the item, saves the cart and renders again.

## Data

No server and no database. The product list is a constant in `main.js`. The cart (name, price, quantity, note) is kept in `localStorage` under `handfood_cart`. The order number on the receipt is random and is not stored.

## Decisions

| Decision | Alternative not taken | Why | Cost accepted |
|---|---|---|---|
| Hand tracking in the browser | Send video to a server | No backend, and frames stay on the device | Depends on the kiosk's processing power and on downloading model files |
| Pinch to click | Dwell time over a target | Explicit intent, no waiting | Needs calibration of thresholds; harder for some users |
| Synthesize DOM clicks | A separate gesture-aware UI layer | Mouse, touch and gesture share the same handlers | Targets must be large; no drag or scroll gestures |
| Hysteresis and debounce on the pinch | Single threshold | Avoids repeated clicks near the limit | Fast repeated pinches are ignored |
| No build step, libraries from CDN with pinned versions | npm and a bundler | Static hosting of five files is enough for a prototype | Needs network; Tailwind Play CDN is not meant for production |
| `@mediapipe/hands` | `@mediapipe/tasks-vision` | It is what the prototype was written with | Legacy package |

## Paradigms and patterns

- Event driven: tracking callback, speech recognition events and DOM listeners in `main.js`.
- Event delegation: a single listener on the product grid.
- Declarative rendering by template strings from state: `renderProducts`, `renderSummary` in `main.js`.
- Imperative module with shared mutable state (`cart`, `isPinching`, smoothed position).
- Declarative theme: Tailwind configuration in `index.html`, effects in `style.css`.

## Security

- No authentication, secrets or server.
- The camera feed is processed by MediaPipe in the page; the code does not upload or store frames.
- Voice notes use the browser's speech recognition, which in some browsers sends audio to the vendor's online service.
- Note text is inserted into the receipt with `innerHTML` without escaping, so markup typed or dictated into the note is interpreted in that browser.
- The cart stays in `localStorage`, so on a shared kiosk an unfinished order is visible to the next person.
- Third-party scripts are loaded from CDNs with pinned versions and no integrity hashes.

## Operation and cost

Static files served by GitHub Pages. No server cost, logging or monitoring. Failures appear only on screen or in the browser console.

## Limits and scale

Each kiosk does its own processing, so more users do not load a server. What breaks first: availability of the CDNs, tracking quality under poor light or with more than one person, and a slow device. The fixed 280 px sidebar and three-column grid do not work on phones.

## Next milestones

| Milestone | Value to the user | Done when |
|---|---|---|
| Working categories and visible names | The menu can be browsed | Each category filters the grid and selected cards keep the name visible |
| Camera and loading states | The person knows what is wrong | Denied camera and failed model load show a message |
| Idle reset | No leftover order for the next person | Cart clears after inactivity |
| `tasks-vision` and built CSS | Maintained library and faster load | No legacy package or Play CDN in `index.html` |
