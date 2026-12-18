# DecodeTech PromptPilot

A lightweight browser extension that automates typing long prompts into AI chat input boxes—supporting both **Word-by-Word** and **Letter-by-Letter** modes, configurable typing speed and start delay, automatic scrolling while typing, and a minimizable floating widget with a quick launcher.

---

## Features

- **Word-by-Word & Letter-by-Letter Typing:** Switch typing modes anytime based on how you want the prompt to appear.
- **Speed & Start Delay Controls:** Adjust typing speed (WPM) and countdown delay (seconds) directly inside the widget, synced via `chrome.storage.sync`.
- **Auto-Scroll While Typing:** Keeps long prompts visible as text is typed into the input field or scrollable container.
- **Hide / Minimizable Launcher:** Minimize the panel into a compact **PromptPilot** button so it stays out of the way and keeps typing uninterrupted in the background.
- **Playback Controls:** Start, Pause, Resume, and Stop anytime with a live progress bar and status indicator.

---

## Project Structure

- `manifest.json` — Extension configuration and permissions
- `content.js` — Floating widget, launcher behavior, typing engine, and auto-scroll logic
- `content.css` — Styling for the widget, controls, and launcher button
- `popup.html` / `popup.js` — Extension popup settings and storage sync

---

## Installation (Load Unpacked)

1. Download or clone this repository to your computer.
2. Open your browser's extensions page (for example, `chrome://extensions/`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the project folder.
5. Open a supported AI chat page and click the **PromptPilot** launcher button to open the panel.

---

## Usage

1. Click **PromptPilot** to open the floating panel.
2. Choose **Typing Mode** (`Word by Word` or `Letter by Letter`), **Speed (WPM)**, and **Delay (sec)**.
3. Paste your prompt into the text box and click **Start**.
4. Use **Pause**, **Resume**, or **Stop** as needed, or click **✕** to minimize the panel while typing continues.

---

## Community & Links

- **YouTube (DecodeTech):** [youtube.com/@DecodeTech-6](http://www.youtube.com/@DecodeTech-6)
- **Telegram (DecodeTech):** [t.me/DecodeTech2](https://t.me/DecodeTech2)
