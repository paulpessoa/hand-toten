**English** | [Português](architecture.pt-BR.md)

# Architecture

HandFood is a single static page (`index.html` + `main.js` + `style.css`). Everything runs in the browser: there is no backend, no database and no build step. External code and assets come from CDNs at load time.

## System context

```mermaid
flowchart TD
  subgraph Devices["Kiosk hardware"]
    Cam["Webcam"]
    Mic["Microphone"]
    Screen["Monitor"]
  end

  subgraph Page["Browser page (index.html)"]
    Camera["camera_utils Camera (640x480)"]
    Hands["MediaPipe Hands (1 hand)"]
    Gesture["onResults: smoothing + pinch detection"]
    Click["performClick: elementFromPoint + click()"]
    Handlers["Event handlers (grid, finalize, new order, mic, modal)"]
    Cart["Cart state (array of items)"]
    Render["renderUI: product grid + summary"]
    Receipt["Receipt panel"]
    Speech["SpeechRecognition (en-US)"]
    Log["System log"]
  end

  subgraph CDN["CDNs"]
    TW["Tailwind Play CDN"]
    JSD["jsDelivr: MediaPipe scripts and model files"]
    GF["Google Fonts: Inter, Orbitron"]
    US["Unsplash: product images"]
  end

  LS[("localStorage: handfood_cart")]

  Cam --> Camera --> Hands --> Gesture --> Click --> Handlers
  Mic --> Speech --> Handlers
  Handlers --> Cart --> Render --> Screen
  Handlers --> Receipt
  Cart --> LS
  Handlers --> Log
  JSD -.-> Hands
  TW -.-> Page
  GF -.-> Page
  US -.-> Render
```

`main.js` is organised in sections: product data, DOM references, utilities (log), custom modal, cart state, rendering, event delegation, checkout, Web Speech API, hand tracking and init. There are no modules; everything lives in one script loaded after the MediaPipe scripts.

## Main user flows

### 1. Build an order with gestures

```mermaid
flowchart TD
  A["Raise hand in front of webcam"] --> B["Cursor follows index fingertip"]
  B --> C{"Pinch over what?"}
  C -->|"Product not in cart"| D["addToCart: qty 1, attach current note"]
  C -->|"Product already in cart"| E["Confirm modal: Remove item?"]
  E -->|"Confirm"| F["removeFromCart"]
  E -->|"Cancel"| B
  C -->|"+ or - button"| G["changeQty"]
  G -->|"qty reaches 0"| F
  C -->|"Nothing clickable"| B
  D --> H["saveCart + renderUI"]
  F --> H
  G --> H
  H --> B
```

### 2. Add a voice note

```mermaid
flowchart TD
  A["Pinch microphone button"] --> B{"SpeechRecognition available?"}
  B -->|"No (e.g. Firefox)"| X["Nothing happens"]
  B -->|"Yes"| C["recognition.start: button turns red and pulses"]
  C --> D["onresult: final + interim text written to notes field"]
  D --> E["Pinch microphone again"]
  E --> F["recognition.stop: button back to idle"]
  F --> G["Next product added stores the note as obs"]
  G --> H["Notes field and transcript cleared"]
```

The notes bar is only visible when the cart has at least one item, but dictation writes into the field even while it is hidden, so a note dictated before the first product is still attached to it. A note is stored only when a product is added for the first time, not when its quantity is increased.

### 3. Finalize and start over

```mermaid
flowchart TD
  A["Pinch FINALIZE"] --> B{"Cart empty?"}
  B -->|"Yes"| C["Modal: Empty Cart"]
  B -->|"No"| D["Random order number 100 to 999"]
  D --> E["Hide categories, show receipt with items, notes and total"]
  E --> F["Pinch New Order"]
  F --> G["Clear cart and localStorage, show categories"]
```

## Gesture click sequence

The most interesting technical flow: how a pinch in front of the camera becomes a normal DOM click.

```mermaid
sequenceDiagram
  participant Cam as Webcam
  participant CU as camera_utils Camera
  participant MH as MediaPipe Hands
  participant OR as onResults
  participant PC as performClick
  participant DOM as DOM
  participant H as Grid click handler
  participant C as Cart

  Cam->>CU: video frame
  CU->>MH: hands.send(image)
  MH-->>OR: multiHandLandmarks[0] (21 points)
  OR->>OR: x = (1 - tip.x) * innerWidth (mirror)
  OR->>OR: smoothX += (targetX - smoothX) * 0.3
  OR->>DOM: move the cursor element
  OR->>OR: dist = hypot(index tip - thumb tip)
  alt dist below 0.04, not pinching, 500 ms since last click
    OR->>PC: performClick(smoothX, smoothY)
    PC->>DOM: cursor .clicking + ripple
    PC->>DOM: elementFromPoint(x, y).closest(button or data-name)
    PC->>DOM: target.click()
    DOM->>H: click event (same path as a mouse click)
    H->>C: addToCart / changeQty / showModal
    C->>DOM: saveCart + renderUI
  else dist at least 0.06
    OR->>OR: isPinching = false
  end
```

## State machines

### Pinch detector

```mermaid
stateDiagram-v2
  [*] --> Open
  Open --> Pinching: distance below 0.04
  Pinching --> Pinching: distance between 0.04 and 0.06 (hysteresis band)
  Pinching --> Open: distance 0.06 or more
  note right of Pinching
    Entering Pinching fires performClick
    only if 500 ms passed since the last click
  end note
```

### Screen

```mermaid
stateDiagram-v2
  [*] --> Ordering
  Ordering --> Ordering: add, change qty, remove
  Ordering --> ModalOpen: remove item or finalize an empty cart
  ModalOpen --> Ordering: Confirm or Cancel
  Ordering --> Receipt: FINALIZE with items
  Receipt --> Ordering: New Order
```

Note that in `Receipt` the product grid is still interactive; the cart is only cleared by "New Order".

## Data model

There is no database. Products are a constant array in `main.js`; the cart is an array serialised to `localStorage` under the key `handfood_cart`. The cart references products by name.

```mermaid
erDiagram
  PRODUCT {
    string name "unique, used as key"
    string img "Unsplash URL"
    number price "USD"
  }
  CART_ITEM {
    string name "matches PRODUCT.name"
    number price "copied from PRODUCT"
    number qty "removed when it reaches 0"
    string obs "voice or typed note, may be empty"
  }
  PRODUCT ||--o| CART_ITEM : "added as"
```

## Key technical decisions and trade-offs

- **No framework, no build.** One HTML file, one script, one stylesheet. Anyone can open it from disk, and there is nothing to compile on a kiosk machine. The cost: no modules, no type checking, no tests, and globals shared across the whole script.
- **Gestures reuse the native click path.** `performClick` hit-tests with `document.elementFromPoint` and calls `target.click()`, so mouse and hand input go through the same delegated handlers. The trade-off is that only elements matching `button, [data-name], #btn-mic` are reachable by gesture; the notes textarea, for example, is not.
- **Smoothing and hysteresis instead of a gesture model.** The cursor uses exponential smoothing (factor `0.3`), and the pinch uses a lower threshold to engage (`0.04`) and a higher one to release (`0.06`) plus a 500 ms debounce. Cheap and predictable, but the thresholds are in normalised image units, so they depend on how far the user stands from the camera.
- **Full re-render with `innerHTML`.** `renderProducts` rebuilds the whole grid on every change. With six products this is simple and fast enough. The receipt also interpolates the dictated note into HTML without escaping, which is fine for a closed demo but should be escaped before using real input.
- **Tailwind Play CDN with inline config.** Brand colors and fonts are defined in a `<script>` in `index.html`. Great for prototyping; Tailwind recommends a compiled build for production, and the page depends on the CDN being reachable.
- **`localStorage` for the cart.** Survives reloads with zero infrastructure. On a shared kiosk, though, an abandoned cart stays for the next customer until someone presses "New Order".
- **MediaPipe settings tuned for precision.** `maxNumHands: 1`, `modelComplexity: 1`, detection confidence `0.8`, tracking confidence `0.7`, camera at 640x480. One hand avoids ambiguity at a kiosk; the higher confidence values reduce false detections at some cost in responsiveness.
- **Web Speech API for dictation.** No API key and almost no code, but it only works in Chromium-based browsers, the language is hard-coded to `en-US`, and in Chrome recognition is performed by the browser vendor's online service, so it needs network access.
