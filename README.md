# CIS 3339 Homework 1

Vue 3 student, course, and enrollment management application with Express and MongoDB.

## Requirements

- Node.js and npm
- MongoDB Community Edition

## MongoDB

Start MongoDB locally. The submitted `backend/.env` file contains:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

No database setup, migration, import, or seed command is required.

## Install

From the project root:

```bash
npm run install:all
```

## Development

Start MongoDB, then run:

```bash
npm start
npm run dev --prefix frontend
```

Open `http://localhost:5173`.

## Production build and run

From the project root:

```bash
npm run build
npm start
```

Open `http://localhost:3000`. The Express server serves the Vite production assets and supports Vue Router refreshes.
