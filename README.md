# To‑Do List App

## Overview
A small, responsive To‑Do List web app built with plain **HTML**, **CSS**, and **JavaScript**. Features include adding, inline editing, deleting (with undo), completion toggles, basic filtering (All / Active / Completed), and persistence using `localStorage`.

## How to run
1. Unzip the package.
2. Open `index.html` in a modern browser (no server required).
3. Use the input to add tasks (press Enter or click **Add**). Double-click a task or click the edit icon to modify it. Click trash to delete (a confirmation appears). Use the **Undo** button or press `Ctrl/Cmd + Z` to restore the last deleted task.

## Storage details
- **localStorage key:** `todo.tasks.v1`
- **Data shape (JSON):**
```json
{
  "tasks": [
    { "id": "t-1690000000000-123", "text":"Buy milk", "completed": false, "createdAt": "2025-11-25T08:00:00.000Z" }
  ]
}
```
The app handles corrupted localStorage by resetting the storage and logging an error to the console.

## Bonuses implemented
- **Undo last delete** (via button or Ctrl/Cmd+Z).
- Small **add/remove animations** and hover/focus effects for improved UX.
