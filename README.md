App Link => https://taskforge-c7aa1o.v2.appdeploy.ai/
# TaskForge

A collaborative project management tool, similar to Trello.

CodeAlpha Full Stack Development internship project.

## Features
- User registration and login
- Group projects with members
- Task cards assigned to members, with priority and due date
- Board columns: Backlog, In progress, Review, Done
- Comments inside tasks

## Tech stack
HTML, CSS, JavaScript, Node.js, Express.js, SQLite (built into Node)

## Run locally
Needs Node.js 22.13 or newer.

    npm install
    npm start

Open http://localhost:3000

## How to use
1. Register, then create a project.
2. Add a teammate by username (they must register first).
3. Add tasks and assign them.
4. Move cards with the status menu and comment on them.
5. Press Refresh to see teammates' changes.

## API
- POST /api/register, POST /api/login
- GET /api/board
- POST /api/projects, /api/members, /api/tasks, /api/status, /api/comments

All routes except register and login need sign-in.

## Database tables
users, sessions, projects, members, tasks, comments

## Project structure
    server.js    routes and database
    auth.js      registration, login, sessions
    public/      web page, styles, browser scripts

## Not included
Notifications and real-time WebSocket updates (optional bonus).
