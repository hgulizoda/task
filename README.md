# Task Management Mini-App

A simple task manager with a React frontend and Node.js/Express backend (TypeScript, in-memory storage).

## Run the app

1. **Backend** (port 3001):
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Frontend** (port 5173, proxies API to backend):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Open http://localhost:5173 in your browser.

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List tasks. Query: `?priority=high&completed=false` |
| POST | `/api/tasks` | Create task (body: `title`, optional `description`, `priority`) |
| PATCH | `/api/tasks/:id` | Update task (partial: title, description, priority, completed) |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Stats: total, completed, pending, byPriority |

Priorities: `low`, `medium`, `high`, `urgent`.
