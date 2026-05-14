# 🍔 HandFood: Touchless Self-Service Kiosk

![HandFood Demo](demo-print.png)

> **Disrupting the Fast-Food Experience with Zero-Touch Innovation.**

HandFood is a professional-grade, browser-native prototype for a touchless self-service kiosk. Designed for high-traffic environments like restaurants and bars, it replaces expensive 43-inch touchscreen totems with a lean, hygiene-first solution powered entirely by computer vision and native Web APIs.

---

## 🚀 The Vision: Hardware-Agnostic Innovation

Traditional self-service totems are a massive capital expenditure. They require specialized hardware, intensive maintenance, and physical contact—which is increasingly a friction point for hygiene-conscious consumers.

**HandFood solves this by shifting the complexity from hardware to software.** 

By leveraging cutting-edge computer vision directly in the browser, we turn any standard monitor and webcam into a sophisticated gesture-controlled interface.

---

## ✨ Key Features

- **🛡️ 100% Touchless Interaction**: Navigate menus and select items using intuitive hand gestures (Pinch-to-Click).
- **🎙️ AI-Powered Voice Notes**: Add order customizations (e.g., "no onions", "extra sauce") using integrated speech recognition.
- **⚡ Zero-Installation Web App**: Runs in any modern browser. No app stores, no specialized OS, no proprietary SDKs.
- **📱 Vertical Display Optimization**: Architected for 27-inch vertical displays common in modern retail environments.
- **📊 Real-Time Performance**: High-frequency tracking with low latency for a fluid, premium feel.

---

## 🛠️ Technical Stack (The "Elite" Specs)

This project is a showcase of maximizing the potential of **Native Web APIs** and high-performance frontend engineering:

- **[MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands)**: Real-time hand tracking and keypoint detection using ML models optimized for web execution.
- **Web Speech API**: Native browser support for high-accuracy transcriptions without external API costs or latency.
- **Tailwind CSS**: A utility-first styling system ensuring a premium, responsive UI with zero CSS bloat.
- **Pure JavaScript Architecture**: No heavy frameworks (React/Vue/Angular) to ensure maximum performance and minimum bundle size—critical for kiosk hardware with limited resources.

---

## 🧑‍💻 How it Works (Developer Deep Dive)

1. **Computer Vision Layer**: The webcam stream is processed by a worker-based MediaPipe instance. We track 21 hand landmarks at 30+ FPS.
2. **Gesture Heuristics**: Click events are triggered by calculating the Euclidean distance between the thumb tip and index finger tip (landmark 4 and 8), with hysteresis and debouncing to prevent accidental triggers.
3. **DOM Hit-Testing**: We map normalized landmark coordinates to screen pixels and use `document.elementFromPoint` to simulate clicks on UI elements, maintaining accessibility and standard event flows.
4. **Voice Integration**: The `SpeechRecognition` interface is utilized for real-time dictation, allowing asynchronous order notes without interrupting the navigation flow.

---

## 📈 Business Impact

- **Cost Reduction**: Save up to 80% on hardware costs by using standard consumer-grade displays and PCs.
- **Hygiene & Safety**: Eliminates the need for physical contact, reducing sanitization needs and improving customer confidence.
- **Rapid Prototyping**: Validate demand and iterate on the UI/UX in days, not months.

---

## 🎮 How to Use

To interact with the kiosk without touching the screen, follow these simple steps:

1.  **Activate Hand Tracking**: Raise your hand in front of the webcam. A yellow cursor will appear on the screen, following your index finger.
2.  **Navigate**: Move your hand to move the cursor. Hovering over a product or button will highlight it.
3.  **Select (Pinch Gesture)**: To click an item, bring your **thumb and index finger together** (pinch). The cursor will shrink and pulse white, triggering a click on the element underneath.
4.  **Add/Remove**:
    *   **Pinch a Product**: Adds it to the cart.
    *   **Pinch the (+) or (-)**: Adjusts the quantity.
    *   **Pinch a selected item**: To remove, pinch again and confirm in the touchless modal.
5.  **Voice Customization**: 
    *   Pinch the **Microphone Icon** at the bottom.
    *   The icon will turn red/active.
    *   Speak your notes (e.g., *"No onions please"*).
    *   Pinch the icon again to stop and save the note.
6.  **Finalize**: Pinch the **FINALIZE** button to complete your order and see your receipt.

---

## 🛠️ Installation & Run

1. Clone the repository.
2. Open `index.html` in a modern browser (Chrome/Edge recommended).
3. Grant camera and microphone permissions.
4. Start ordering!

---

*HandFood — Redefining the future of retail, one gesture at a time.*
