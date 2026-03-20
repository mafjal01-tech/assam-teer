# Assam-Guwahati Teer Result Website

A complete production-ready web application for displaying Assam-Guwahati Teer results, common numbers, and blog posts, with a powerful admin dashboard.

## Technology Stack

- **Frontend**: React 19, Vite, React Router, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express.js
- **Database**: SQLite (via \`better-sqlite3\`)
- **Authentication**: JWT (JSON Web Tokens)

*Note: While Next.js and MongoDB were requested, this environment is pre-configured for React + Vite. The architecture has been adapted to use a Full-Stack Express + Vite setup with SQLite for maximum portability and ease of deployment.*

## Features

- **Public Pages**:
  - Home: Today's FR/SR results, live status, countdown, recent results, and common numbers.
  - Previous Results: Archive of past results with search and filtering.
  - Common Numbers: House, Ending, Direct, and Dream numbers.
  - Blog: Articles and news related to Teer.
  - About: Information about how the game works.
- **Admin Dashboard**:
  - Secure JWT-based login.
  - Manage Results (Add, Edit, Delete, Update Status).
  - Manage Common Numbers.
  - Manage Blog Posts (Rich text content, SEO metadata).
  - Website Customization (Site Title, Theme Color, Logo, Footer Text).

## Default Admin Credentials

- **Username**: \`admin\`
- **Password**: \`admin123\`

*(Please change the password in a production environment by updating the database or adding a change password feature).*

## Local Development

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`
   The app will be available at \`http://localhost:3000\`.

## Production Build

1. Build the frontend assets:
   \`\`\`bash
   npm run build
   \`\`\`

2. Start the production server:
   \`\`\`bash
   NODE_ENV=production node --loader ts-node/esm server.ts
   # Or compile server.ts to JS and run with node
   \`\`\`

## Deployment Instructions

### Deploying to a VPS (Recommended for Full-Stack Apps with SQLite)

Since this app uses a local SQLite database (\`teer.db\`), it is best deployed to a VPS (like DigitalOcean, Linode, or AWS EC2) rather than serverless platforms like Vercel (which have ephemeral filesystems).

1. Clone the repository on your VPS.
2. Install Node.js (v18+) and npm.
3. Run \`npm install\`.
4. Run \`npm run build\`.
5. Use a process manager like **PM2** to keep the server running:
   \`\`\`bash
   npm install -g pm2
   pm2 start "npm run dev" --name "teer-app"
   \`\`\`
   *(For true production, compile \`server.ts\` to JavaScript and run that with PM2).*
6. Set up **Nginx** as a reverse proxy to forward traffic from port 80/443 to port 3000.
7. Secure your domain with an SSL certificate using **Certbot** (Let's Encrypt).

### Deploying to Vercel / Netlify

If you wish to deploy to Vercel or Netlify, you will need to separate the frontend and backend:
1. Deploy the React frontend (the \`dist\` folder) to Vercel/Netlify.
2. Migrate the SQLite database to a managed database like **MongoDB Atlas** or **PostgreSQL** (Supabase/Neon).
3. Host the Express backend on a service like Render, Railway, or Heroku.
4. Update the \`API_URL\` in \`src/lib/api.ts\` to point to your new backend URL.

## Environment Variables

Create a \`.env\` file in the root directory for production:

\`\`\`env
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=production
\`\`\`

## SEO Optimization

To further improve SEO:
- The app currently uses an SPA architecture. For better SEO, consider migrating the frontend components to a Next.js project if deploying outside this environment.
- Add \`react-helmet-async\` to dynamically update \`<title>\` and \`<meta>\` tags on each route.
- Generate a \`sitemap.xml\` and \`robots.txt\` in the \`public\` folder.
