# TaskFlow

A responsive task-management application built with React and Vite.

## Features

- Create an account and sign in (local demo authentication)
- Create, edit, complete, and delete tasks
- Move deleted tasks to History, restore them, or permanently delete them
- Upcoming and Completed task views
- Calendar view
- Search, filters, and sorting
- Productivity overview and weekly activity
- Smart task insights for overdue and upcoming deadlines
- Light and dark themes
- English and Arabic interface
- Browser notifications
- Export and import task backups
- WhatsApp technical-support link

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

## Check before release

```bash
npm run lint
npm run build
```

## Important demo limitation

TaskFlow currently stores accounts and task data in the browser's `localStorage`. This is a front-end demonstration, not production authentication or cloud storage. Data is limited to the browser and device, can be cleared by the user, and is not protected by a server. Do not use real or sensitive passwords or data.

For a production release, replace the local demo authentication and storage with a secure backend and database.
