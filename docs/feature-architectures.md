# Browse Assist — Feature Architectures & State Flows

This document complements [architecture.md](./architecture.md) by detailing the internal module boundaries, event pipelines, and state machines of Browse Assist's multi-module features.

---

## 1. Event & Lifecycle Orchestration

`src/content.ts` evaluates Per-Site Rules (including SPA URL changes via `spaUrlWatcher.ts`) and uses `reconcileFeature()` diffing before activating or deactivating each feature (and passes pre-resolved `{ settings, siteRules }` context to Quick Hub), while `src/core/wheelDispatcher.ts` arbitrates all `wheel` events across `capture` and `bubble` phases.

```mermaid
flowchart TD
    W["window wheel event"] --> CAP["Capture Phase (wheelDispatcher)"]
    CAP --> P150["150: image-hover-preview"]
    P150 -->|consumed| STOP["preventDefault + stopImmediatePropagation"]
    P150 -->|pass| P100["100: video-wheel-control"]
    P100 -->|consumed| STOP
    P100 -->|pass| P50["50: mouse-zoom"]
    P50 -->|consumed| STOP
    P50 -->|pass| P10C["10: smooth-scroll (aggressive)"]
    P10C -->|consumed| STOP
    P10C -->|pass| PAGE["Target & Page Listeners"]
    PAGE --> BUB["Bubble Phase (wheelDispatcher)"]
    BUB --> P10B["10: smooth-scroll (smart)"]
    P10B -->|"!defaultPrevented & scrollable"| PREV["preventDefault -> rAF Scroll"]
    P10B -->|yield| NAT["Native Browser Scroll"]
```

---

## 2. Element Toys (`src/features/element-toys/`)

Triggered via `chrome.commands` (`toggle_element_toys`) or Quick Hub (`MESSAGE_TYPES.TRIGGER_ELEMENT_TOYS`), Element Toys coordinates an isolated inspection/editing session with undo history.

```mermaid
flowchart LR
    BG["background.ts / Quick Hub"] -->|"TRIGGER_ELEMENT_TOYS"| L["logic.ts (Session Orchestrator)"]
    L --> OV["overlay.ts (Highlight & Resize Handles)"]
    L --> TB["toolbar.ts (Floating HUD)"]
    L --> SM["scopeManager.ts (Parent/Child Depth)"]
    L --> UM["undoManager.ts (Ctrl+Z Stack)"]
    L --> SU["scrollUnlock.ts (Unfreeze Overflow)"]

    L -->|zap| AZ["actions/zap.ts"]
    L -->|hide| AH["actions/hide.ts"]
    L -->|edit| AE["actions/edit.ts"]
    L -->|move| AM["actions/move.ts"]
    L -->|resize| AR["actions/resize.ts"]

    AZ & AH & AE & AM & AR -->|push snapshot| UM
```

---

## 3. Quick Scroll (`src/features/quick-scroll/`)

Quick Scroll supports edge double-clicks, floating action buttons (`core/fab`), return-to-position memory, and cross-platform Hold-to-Pan autoscroll.

```mermaid
stateDiagram-v2
    [*] --> Idle: activate()
    Idle --> Jumping: "Edge Double-Click / Button Click"
    Jumping --> Idle: "Smooth scroll complete (returnMemory saved)"

    Idle --> PanArmed: "Pointer Down on Quick Scroll Button"
    PanArmed --> Idle: "Pointer Up (< drag threshold) -> Jump Top/Bottom"
    PanArmed --> PanActive: "Hold / Drag >= threshold"
    PanActive --> PanActive: "Pointer Move -> panPhysics velocity (up to 9000 px/s) + panOverlay"
    PanActive --> Idle: "Pointer Up / Esc / Blur"
```

- **Modules**: `logic.ts` (lifecycle & edge listeners), `panController.ts` (pointer state machine), `panPhysics.ts` (deadzone + exponential velocity curve), `panOverlay.ts` (directional indicator), `returnMemory.ts` (restore prior scroll offset), `nativeDetect.ts`.

---

## 4. Image Hover Preview (`src/features/image-hover-preview/`)

Image Hover Preview transitions seamlessly from hover peek to pinned zoom/pan mode inside an isolated Shadow DOM card (`previewCard.ts`) with adaptive page theming (`detectPageTheme`).

```mermaid
stateDiagram-v2
    [*] --> Idle: activate()
    Idle --> Peek: "Hover <img> / image link (+ modifier if configured)"
    Peek --> Idle: "Mouse leave / Esc / Keyup"
    Peek --> Pinned: "1st Wheel event (enableScrollPin=true, stays at 1.0x)"
    Pinned --> Pinned: "Subsequent Wheel -> cursor-centered zoom (1x-8x)"
    Pinned --> Pinned: "Left-drag -> pan (clampPan in zoomPan.ts)"
    Pinned --> Idle: "Outside Click / Esc / Re-press Modifier / Unpin Button"
```

---

## 5. Video Wheel Control (`src/features/video-wheel-control/`)

Combines `wheelDispatcher` (priority `100`), `keyboardControl.ts` (`0–9` percentage seek & Hold `X` boost), and `videoDetector.ts` (Shadow DOM & visibility scoring) around a unified `osd.ts` HUD.

```mermaid
flowchart TD
    V["HTML5 <video> Detected (videoDetector.ts)"] --> W["Wheel Input (priority 100)"]
    V --> K["Keyboard Input (keyboardControl.ts)"]

    W -->|"Volume modifier"| VOL["Adjust volume / Click mute"]
    W -->|"Speed modifier"| SPD["Adjust playbackRate"]
    W -->|"Seek modifier"| SEK["Seek seconds / Frame step (paused)"]
    W -->|"Shift+Alt+Click"| CAP["frameCapture.ts (PNG to Clipboard)"]

    K -->|"0-9 (enableNumberSeek)"| PCT["Seek to 0%-90% duration"]
    K -->|"Hold X"| BST["2.0x Temporary Boost"]

    VOL & SPD & SEK & CAP & PCT & BST --> OSD["osd.ts (Unified Floating HUD)"]
```

---

## 6. Compact Features Summary

The remaining features follow a direct single-orchestrator pattern (`logic.ts` + optional `background.ts`):

| Feature | Modules | Core Responsibility |
| --- | --- | --- |
| **Allow Right Click** | `logic.ts`, `background.ts` | Per-tab event/CSS unblocking via `Alt+R` or Popup toggle |
| **Context Menu Actions** | `logic.ts`, `background.ts`, `linkUtils.ts` | Tracking param stripping, clean URL & Markdown copy |
| **Super Drag** | `logic.ts`, `background.ts` | Drag text to search / drag links to open background tabs |
| **Smooth Scrolling** | `logic.ts` | `rAF` scroll interpolation via `wheelDispatcher` (`capture`/`bubble`) |
| **Mouse Pin-to-Zoom** | `logic.ts` | Modifier + Wheel cursor-centered zoom via `wheelDispatcher` (`50`) |
| **Universal PiP** | `logic.ts`, `hoverButton.ts`, `background.ts` | `Alt+P` detachment, isolated Shadow DOM hover button, & `chrome.storage.session` tab tracking |
| **Color Picker** | `logic.ts`, `background.ts`, `colorUtils.ts` | `Alt+Shift+C` EyeDropper API & HEX/RGB/HSL clipboard copy |
| **Quick Hub** | `logic.ts`, `actions.ts`, `menuView.ts`, `background.ts` | Edge-triggered floating launcher consuming resolved `content.ts` context |
