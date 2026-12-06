**English** | [Português](README.pt-BR.md)

# HandFood

Browser prototype of a self-order kiosk operated without touching the screen. A webcam tracks one hand: the index finger moves a cursor and a pinch between thumb and index finger clicks. Order notes can be dictated by voice. It is a study of gesture input for anyone exploring kiosk interfaces, not a product: there is no backend, payment or real menu.

- Live demo: [paulpessoa.github.io/hand-toten](https://paulpessoa.github.io/hand-toten/) (needs a webcam)
- Documentation: [System design](docs/SYSTEM_DESIGN.md) · [Architecture](docs/architecture.md) · [Design system](docs/design-system.md)

## Screenshots

Captured from a local run with the browser's synthetic camera (the green pattern in the camera panel).

![Desktop](docs/screenshots/desktop.png)

| Portrait screen | Phone |
|---|---|
| <img src="docs/screenshots/kiosk-portrait.png" alt="Portrait screen" width="360"> | <img src="docs/screenshots/mobile.png" alt="Phone" width="220"> |

The phone capture shows that the layout does not adapt to small screens.

## Stack

HTML, CSS and JavaScript without a build step, [MediaPipe Hands](https://github.com/google-ai-edge/mediapipe) (legacy `@mediapipe/hands` package), Web Speech API, Tailwind CSS through the Play CDN. Product photos are loaded from Unsplash.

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

More diagrams (flows, sequence, state machine, data model) in [docs/architecture.md](docs/architecture.md) and design notes in [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md).

## Run it

Serve the folder and open it in Chrome or Edge, for example:

```bash
git clone https://github.com/paulpessoa/hand-toten.git
cd hand-toten
npx serve .
```

Allow camera access, and microphone access for voice notes. An internet connection is required because libraries, model files and images come from CDNs.

## How to use

1. Show one hand to the camera. A round cursor follows the index finger.
2. Pinch thumb and index finger together over a product to add it.
3. Use the plus and minus buttons to change the quantity. Pinching a product already in the order asks to remove it.
4. To attach a note, pinch the microphone button, speak, and pinch again. The note goes to the next product added. The recognition language is English.
5. Pinch "Finalize" to see the receipt, and "New Order" to start over.

A mouse also works.

## Status and next steps

Working prototype, with no automated tests.

Known problems: category buttons do not filter the menu; the quantity bar covers the product name; notes dictated after the last product are not saved to it; the layout assumes a large screen; there is no message when the camera is denied.

Next:

- Fix the problems above.
- Migrate to `@mediapipe/tasks-vision`.
- Replace the Tailwind Play CDN with a built stylesheet.
- Escape note text before rendering the receipt.

## License

No license file yet.

Author: [Paul Pessoa](https://github.com/paulpessoa)
