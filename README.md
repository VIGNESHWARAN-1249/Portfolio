# Personal Portfolio — Full Stack

A minimal, responsive developer portfolio built with HTML, CSS, vanilla JavaScript, Node.js, Express and MongoDB.

## Requirements

- Node.js 18+
- MongoDB Atlas account (or a local MongoDB server)
- npm

## 1. Install

Open a terminal in this project folder:

```bash
npm install
```

## 2. Configure MongoDB

1. Create a free cluster at https://www.mongodb.com/atlas.
2. In Atlas, create a database user and password.
3. In Network Access, allow your current IP address (for local development). For a deployed service, allow the Render service to connect; do not leave broad access enabled unless you understand the risk.
4. Copy the connection string from **Connect → Drivers**.
5. Copy `.env.example` to `.env`.
6. Put your connection string in `MONGODB_URI`. Replace the username, password and cluster host. URL-encode special characters in the database password.
7. Set `ADMIN_KEY` to a long, random secret. Keep `.env` private and never commit it.

Example database name in the connection string: `portfolio`.

## 3. Add starter projects (optional)

```bash
npm run seed
```

This inserts the three sample projects only if the projects collection is empty. Review `seed.js` and edit the sample descriptions, links and technologies before running it. Running it again will not duplicate or overwrite existing projects.

## 4. Run locally

```bash
npm run dev
```

Open http://localhost:5000.

The health endpoint is http://localhost:5000/api/health.

## 5. Customize your details

Edit `public/index.html`:
- Change the introduction and about text.
- Update LinkedIn and GitHub profile links.
- Replace `your.email@example.com` with your real email in both the `mailto:` link and visible text.
- Update skills and education details.

Edit `seed.js` before seeding to change sample project details. Alternatively, manage projects through the protected API below.

## API

### Public
- `GET /api/health` — server/database status.
- `GET /api/projects` — list projects.
- `POST /api/contact` — save a contact message.

Contact request body:

```json
{
  "name": "Your name",
  "email": "you@example.com",
  "message": "Hello!"
}
```

### Protected project management

All project write operations require this request header:

`x-admin-key: YOUR_ADMIN_KEY`

- `POST /api/projects` — create a project.
- `PUT /api/projects/:id` — update a project.
- `DELETE /api/projects/:id` — delete a project.

Example create request body:

```json
{
  "title": "My Project",
  "description": "A short description.",
  "technologies": ["HTML", "CSS", "JavaScript"],
  "liveUrl": "https://example.com",
  "githubUrl": "https://github.com/username/repository",
  "featured": true,
  "sortOrder": 1
}
```

Use Postman, Insomnia or `curl` to call protected routes. Never put `ADMIN_KEY` in frontend JavaScript or expose it in a public repository. This starter has no admin dashboard.

## Deployment (Render)

This project serves the frontend and API from the same Express app, so you only need one web service.

1. Push the project to a GitHub repository. Do not upload `.env` or `node_modules`.
2. In Render, create **New → Web Service** and connect the repository.
3. Set **Root Directory** to the project root (leave blank if this repository contains only this project).
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables in Render:
   - `MONGODB_URI`
   - `ADMIN_KEY`
   - `NODE_ENV=production`
7. Deploy. Open the Render URL and check `/api/health`.

MongoDB Atlas must allow connections from your Render service. Follow Render's current outbound IP guidance or use an appropriately secured Atlas network configuration.

## Notes

- Contact messages are stored in MongoDB. This starter does not include a private inbox/admin page to read them.
- Project creation, update and deletion are protected by `ADMIN_KEY`.
- Add your own resume PDF to `public/` and link it from the page if desired.
- Review all sample personal details and links before publishing.
