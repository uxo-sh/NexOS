# NexOS — The Browser-Native Desktop Experience

![NexOS Premium Desktop Wallpaper](nexos_bg.png)

NexOS is a high-performance, browser-native desktop environment built with pure HTML, CSS, and vanilla JavaScript. It simulates a modern operating system's interface and functionality entirely within the browser, featuring a window management system, a suite of integrated applications, and a rule-based assistant.

## ✨ Key Features

### 🖥️ Native Desktop Interface
- **Dynamic Desktop**: A grid of draggable icons with double-click interaction.
- **Taskbar & Start Menu**: Quick access to applications, system tray with real-time clock, and notifications.
- **Window Management (WMS)**: Fully functional windows that are draggable, resizable, minimizable, and maximizable. Includes edge-snapping for quick layout management.

### 🚀 Integrated Applications
1.  **NexPad (Notepad)**: A robust text editor with word/character counting, localStorage persistence, and .txt export capability.
2.  **NexCalc (Scientific Calculator)**: Switches between standard and scientific modes, featuring history tracking and full keyboard support.
3.  **NexFiles (File Explorer)**: A Virtual File System (VFS) that persists in localStorage. Navigate folders, manage files, and open text documents directly in NexPad.
4.  **NexSnake (2D Game)**: A classic Snake game with increasing difficulty levels and persistent high scores.
5.  **NexMaze (3D Game)**: A first-person 3D raycasting engine (Wolfenstein-style) rendered in real-time.

### 🤖 NexAssist & Customization
- **NexAssist**: A rule-based assistant that triggers system actions (opening apps, changing themes) through natural language commands.
- **NexTheme**: Deep personalization engine with 4 built-in themes (Dark, Light, Solarized, Retro CRT), dynamic background generation (Aurora, Space, Cyberpunk), and transparency controls.

## 🛠️ Technology Stack
- **Core**: HTML5, CSS3 (Vanilla), JavaScript (ES6+).
- **Graphics**: Canvas 2D for background generation and game rendering; Raycasting for 3D simulation.
- **Persistence**: LocalStorage API for all user settings, files, and high scores.
- **Zero Dependencies**: Built without any external libraries or frameworks for maximum performance and portability.

## 🚀 Getting Started
NexOS is designed to be highly portable:
1.  Clone the repository.
2.  Open `index.html` in any modern web browser (Google Chrome highly recommended).
3.  Enjoy the browser-native OS experience!

## 📂 Project Structure
```
/
├── index.html           # Main entry point
├── style.css            # Global styles and design system
├── js/
│   ├── core/
│   │   ├── System.js         # OS Controller
│   │   ├── WindowManager.js  # WMS Logic
│   │   └── VFS.js            # Virtual File System
│   ├── apps/
│   │   ├── NexPad.js         # Text Editor
│   │   ├── NexCalc.js        # Calculator
│   │   ├── NexFiles.js       # File Explorer
│   │   ├── NexSnake.js       # 2D Snake
│   │   ├── NexMaze.js        # 3D Raycasting
│   │   └── NexTheme.js       # Settings Engine
│   └── assistant/
│       └── NexAssist.js      # Rule-based Assistant
└── README.md            # This documentation
```

---
