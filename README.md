# { CodeCraft } — Online Compiler & Web IDE

> A feature-rich, VS Code-inspired online compiler and web development environment built with React, Monaco Editor, and Tailwind CSS.

**Mini Project — B.Tech Computer Science**

---

## ✨ Features

### 🖥️ Multi-Language Code Execution
- **HTML / CSS / JavaScript** — Full web development workspace with live browser preview
- **Python** — Execute Python scripts via Judge0 API
- **C++** — Compile and run C++ programs
- **Java** — Compile and run Java programs
- **JavaScript (Standalone)** — Runs 100% offline in the browser using a sandboxed engine

### 📁 VS Code-Style File Explorer
- Create **files** and **folders** with nested directory support
- **Drag & Drop** files between folders to reorganize your workspace
- Right-click context actions (rename, delete)
- Persistent file tree saved to `localStorage`

### 📑 Tabbed Editor Interface
- Open multiple files as closable tabs
- Click to switch between files instantly
- Active tab highlighting with blue accent border
- Smart tab management — closing the active tab auto-selects the next one

### ↔️ Resizable Panels
- Custom-built drag handles between the **Explorer**, **Editor**, and **Terminal**
- Smooth, lag-free resizing with vanilla React (no heavy libraries)
- Remembers your preferred panel sizes

### 🖥️ Integrated Terminal
- **Terminal tab** — Displays compiler output with syntax-colored prompt
- **Output tab** — Raw build logs
- **Problems tab** — Static analysis placeholder
- **Live Browser tab** — Real-time HTML/CSS/JS preview with Tailwind support

### 🔍 Console Log Interception
- `console.log()`, `console.error()`, and `console.warn()` from your web project are captured from the sandboxed iframe and routed directly into the Terminal output — no DevTools needed!

### 🛡️ Comprehensive Error Handling
- **Infinite loop protection** — JS execution has a 5-second timeout
- **Smart error hints** — Beginner-friendly messages for SyntaxError, ReferenceError, TypeError
- **Network error detection** — Offline mode, rate limiting, invalid API key alerts
- **Compiler error parsing** — TLE, MLE, Runtime Errors from Judge0 are displayed clearly
- **File validation** — 1MB upload limit, extension checks, corrupted file detection

### 📤 Import / Export
- **Import** — Upload `.html`, `.css`, `.js`, `.py`, `.cpp`, `.java` files directly into the workspace
- **Export** — Download your entire web project as a single bundled `.html` file, or export standalone code files

---

## 🛠️ Tech Stack

| Layer           | Technology                                    |
|-----------------|-----------------------------------------------|
| **Frontend**    | React 19, Vite                                |
| **Editor**      | Monaco Editor (`@monaco-editor/react`)        |
| **Styling**     | Tailwind CSS (via CDN for preview), Custom CSS|
| **Icons**       | Lucide React                                  |
| **API**         | Judge0 CE (via RapidAPI) for Python/C++/Java  |
| **HTTP Client** | Axios                                         |
| **Storage**     | Browser `localStorage`                        |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+ and **npm** installed on your system

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/online-compiler.git

# 2. Navigate to the project
cd online-compiler

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

The app will be running at **http://localhost:5173**

### (Optional) Enable Python, C++, Java Execution

JavaScript and HTML run 100% offline. To enable compiled languages:

1. Visit [Judge0 on RapidAPI](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Sign up for the **free tier** (100 requests/day)
3. Copy your `X-RapidAPI-Key`
4. Open `src/api/piston.js` and paste the key at **line 5**

---

## 📂 Project Structure

```
online-compiler/
├── public/                  # Static assets
├── src/
│   ├── api/
│   │   └── piston.js        # Code execution engine (JS sandbox + Judge0 API)
│   ├── assets/               # Images and icons
│   ├── components/
│   │   ├── CodeEditorWindow.jsx   # Monaco Editor wrapper
│   │   ├── FileExplorer.jsx       # VS Code file tree with drag & drop
│   │   ├── LanguageSelector.jsx   # Language dropdown
│   │   └── OutputConsole.jsx      # Terminal, Output, Problems, Live Browser tabs
│   ├── constants/
│   │   └── languages.js     # Language configs and starter code snippets
│   ├── App.jsx              # Main application (layout, state, resizers)
│   ├── index.css            # Global styles
│   └── main.jsx             # React entry point
├── index.html               # HTML shell
├── package.json
├── vite.config.js
└── README.md
```

---

## 📸 Screenshots

> Add screenshots of your running app here before submission!

---

## 🧪 How It Works

### JavaScript Execution (Offline)
User code is evaluated using `new Function(sourceCode)` inside a sandboxed environment. `console.log` is temporarily intercepted to capture output, with a 5-second timeout guard against infinite loops.

### HTML/CSS/JS Web Preview
All workspace files are combined into a single HTML document and injected into a sandboxed `<iframe>` via `srcDoc`. A `postMessage` interceptor captures `console.log/error/warn` from the iframe and routes them back into the Terminal.

### Python / C++ / Java Execution (Online)
Source code is sent to the **Judge0 CE** API via RapidAPI. The API compiles and executes the code on a remote server, returning `stdout`, `stderr`, and status codes which are parsed and displayed in the Terminal.

---

## 👥 Team Members

| Name       | Role               |
|------------|---------------------|
| Rohit Kumar | Full Stack Developer |

---

## 📄 License

This project is created for educational purposes as part of a B.Tech Mini Project.

---

<p align="center">
  Built with ❤️ using React & Monaco Editor
</p>
