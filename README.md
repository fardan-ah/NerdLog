# Nerdlog

A personal desktop app for tracking ticket time and daily work, built with Electron.

## Features

- Ticket timers with start, pause and done
- Always-on-top mini timer window with IST clock
- Dashboard, Tickets, Pending, Work Done and Calculator views
- Comments and manual time entries on tickets
- Local-only storage (no cloud, no account)

## Requirements

- [Node.js](https://nodejs.org) (LTS version) with npm
- [Git](https://git-scm.com)
- Windows (developed and tested on Windows)

## Install and run

```bash
git clone https://github.com/fardan-ah/NerdLog.git
cd NerdLog
npm install
npm start
```

`npm install` downloads Electron (v33.2.1), so the first run needs an internet connection.

## Where is my data?

All data is saved in a local `data.json` file inside the app's user-data folder (under your `AppData` directory). It is never stored in this repository.

## Project structure

| File | Purpose |
| --- | --- |
| `main.js` | Electron main process, data storage, windows |
| `preload.js` | Secure bridge between main and UI |
| `index.html`, `app.js`, `style.css` | Main window UI |
| `mini.html`, `mini.js` | Floating mini timer |
| `common.js` | Shared helpers and icons |
