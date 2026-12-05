**English** | [Português](design-system.pt-BR.md)

# Design system

HandFood's visual language comes from two places: the inline Tailwind config in `index.html` (brand colors and font families) and `style.css` (cursor, ripple and animations). Everything else uses Tailwind's default scale. The interface is built for a fixed kiosk screen operated from a distance, so targets are large, type is heavy and feedback is very visible.

## Color tokens

Custom tokens (from `tailwind.config` in `index.html`):

| Token | Hex | Usage |
|---|---|---|
| `brand` | `#ffbc0d` | Primary buttons (FINALIZE, New Order), active category, selected product border and quantity bar, hand cursor, ripple ring |
| `danger` | `#da291c` | Prices, "Menu" title, header underline, Confirm button in the modal, active microphone |
| `surface` | `#f3f4f6` | Page background |

Tailwind defaults used throughout:

| Color | Usage |
|---|---|
| `white` | Cards, sidebar, bars, modal, cursor border |
| `gray-900` / `gray-800` | Main text, receipt lines |
| `gray-600` / `gray-700` | Secondary text, inactive category buttons |
| `gray-400` / `gray-500` | Labels, placeholder, log, notes in the receipt |
| `gray-50` / `gray-100` / `gray-200` | Inactive buttons, borders, dividers |
| `black/50` | Modal backdrop (with `backdrop-blur-sm`) |
| `green-500` | Camera status dot when tracking is active (intended, see notes) |
| `red-700` | Hover state of the modal Confirm button |

Translucent values in `style.css`: cursor glow `rgba(255,188,13,0.4)`, mic pulse `rgba(218,41,28,0.6)` fading to `0`, scrollbar thumb `rgba(0,0,0,0.12)`.

## Typography

| Family | Weights loaded | Tailwind name | Used for |
|---|---|---|---|
| Inter | 400, 700, 900 | `font-sans` (body default) | All UI text |
| Orbitron | 700 | `font-display` | "Menu" and "RECEIPT" headings |
| System monospace | - | `font-mono` | Receipt body and system log |

Both web fonts load from Google Fonts. The style leans on `font-black` (900), uppercase and wide tracking (`tracking-wider`, `tracking-widest`) for labels and buttons, and tight tracking (`tracking-tight`, `tracking-tighter`) for big numbers and titles.

Scale in use:

| Size | Where |
|---|---|
| `text-4xl` | Page title "Choose your meal", order number |
| `text-3xl` | Cart total |
| `text-2xl` | Modal title |
| `text-xl` | FINALIZE, display headings, quantity |
| `text-lg` / `text-base` | Prices, product names, receipt title |
| `text-sm` / `text-xs` | Buttons, notes, item count |
| `text-[10px]` / `text-[8px]` | Section labels, log, camera status |

## Spacing, radius and shadows

- **Spacing:** main area `p-8` with `gap-6`; sidebar `p-5` with `gap-4`; product grid `gap-5`; cards `p-4`.
- **Radius:** `rounded-3xl` for cards, bars and modal; `rounded-2xl` for category buttons, images and the mic button; `rounded-xl` for quantity and modal buttons; `rounded-full` for the cursor, status dot and status pill.
- **Shadows:** from `shadow-sm` (sidebar) up to `shadow-2xl` (selected card, FINALIZE, modal); `shadow-inner` on the receipt and camera frame; glow `box-shadow` on the cursor.
- **Ring:** selected product uses `ring-2 ring-brand/20` on top of the brand border.

## Layout and breakpoints

- Full-viewport app: `h-screen w-screen overflow-hidden`.
- CSS grid with a fixed `280px` sidebar and a flexible main column.
- Product grid with a fixed 3 columns.
- No responsive breakpoints are defined: the layout targets one known kiosk screen. The screenshot in the README shows it on a vertical display.

## Dark mode

Not supported. The UI is light only.

## Iconography

Two inline SVG icons in an outline style (24x24 viewBox, `stroke="currentColor"`, `stroke-width="2"`): a pencil in the notes bar and a microphone in the mic button. The quantity controls use the `&minus;` and `+` characters.

## Motion

| Name | Defined in | Duration | Effect |
|---|---|---|---|
| Cursor follow | `#cursor` transition | 0.08 s (transform), 0.15 s (color, shadow) | Smooth movement and click state |
| Clicking | `#cursor.clicking` | 200 ms (class toggled in JS) | Cursor scales to 0.5, turns white, strong glow |
| Ripple | `.ripple` / `ripple-expand` | 0.5 s | Brand-colored ring scales 5x and fades |
| Click pulse | `.clicked-effect` / `pulse` | 0.35 s | Target scales to 0.95 and back |
| Mic active | `#btn-mic.active` / `mic-pulse` | 1.2 s, infinite | Red button with an expanding red halo |
| Press | Tailwind `active:scale-95` / `active:scale-90` | Tailwind default | Buttons shrink when pressed with a mouse |
| Modal | `scale-95` to `scale-100` | 150 ms hide delay | Pop-in and pop-out |

## Core components

| Component | Variants / states | Notes |
|---|---|---|
| Hand cursor (`#cursor`) | default, `.clicking` | 28 px brand dot with white border, fixed, `pointer-events: none` |
| Ripple | single | Created per click and removed after 500 ms |
| Category button (`.cat-btn`) | active (brand), inactive (gray) | Visual only, no handler yet |
| Product card | default, hover (brand/50 border, image zoom), selected (brand border, ring, quantity bar) | Rendered from `PRODUCTS`, carries `data-name` and `data-price` |
| Quantity button (`.qty-btn`) | `inc`, `dec` | White 36 px squares inside the brand bar |
| Notes bar (`#obs-bar`) | hidden, visible | Visible when the cart has items |
| Order summary | single | Item count and total |
| Mic button (`#btn-mic`) | idle, `.active` | 64 px square; red and pulsing while listening |
| Primary button | FINALIZE, New Order | Brand background, black text, `font-black`, uppercase |
| Modal | alert (OK only), confirm (Cancel + Confirm) | Replaces `alert`/`confirm`; Confirm uses `danger` |
| Receipt panel | hidden, visible | Monospace, dashed dividers, Orbitron title |
| System log | single | Last 12 events, newest first |
| Camera feed | Loading, Touchless Active | Mirrored video with a status pill |

## Accessibility notes

- **Contrast.** Black on `brand` is about 12.4:1 and white on `danger` about 4.9:1, both above WCAG AA for normal text. `danger` text on the `surface` background is about 4.4:1, slightly below AA for small text (it is used for large, bold prices, where the large-text threshold of 3:1 applies). `gray-400` labels on white are about 2.5:1, below AA.
- **Targets.** Gesture targets are large (64 px mic, FINALIZE with `px-12 py-6`, whole product cards), which suits imprecise hand pointing.
- **Alternative input.** Because gestures call native `click()`, the kiosk also works with a mouse.
- **Gaps.** Product cards are `div`s, so they cannot be reached with the keyboard. The mic button has no accessible name (`aria-label`). The modal does not trap focus. Animations do not respect `prefers-reduced-motion`. Selection is shown by color plus the quantity bar, which helps users who don't perceive color.
- **Language.** Page is `lang="en"` and speech recognition is `en-US`.

## Implementation notes

- The camera status dot is rendered with `bg-gray-400`, but `startCamera()` replaces `bg-gray-300` with `bg-green-500`. Because the class names don't match, the dot stays gray (it does start pulsing, and the label changes to "Touchless Active").

## Voice and tone

Short, direct, English UI copy: "Choose your meal", "Any notes? E.g. no onions...", "Remove Item", "Add items before finalizing." Primary actions and labels are uppercase ("FINALIZE", "NEW ORDER", "ORDER SUMMARY"), and the system log uses uppercase status messages ("CAMERA READY", "GESTURE CLICK").
