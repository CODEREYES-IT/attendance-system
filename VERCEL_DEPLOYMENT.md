# Vercel Deployment Guide

This guide will help you deploy the Gift Collection Attendance System to Vercel.

## Prerequisites

1. A Vercel account (sign up at https://vercel.com)
2. A Turso database account (free tier available at https://turso.tech)
3. Git repository (GitHub, GitLab, or Bitbucket)

## Step 1: Set Up Turso Database

Since Vercel uses serverless functions, we need a cloud database. Turso is a SQLite-compatible database that works perfectly with serverless.

1. **Sign up for Turso**: Go to https://turso.tech and create a free account
2. **Create a database**:
   ```bash
   # Install Turso CLI
   curl -sSfL https://get.tur.so/install.sh | bash
   
   # Login to Turso
   turso auth login
   
   # Create a database
   turso db create attendance-system
   
   # Create a database token
   turso db tokens create attendance-system
   ```
3. **Get your database URL**:
   ```bash
   turso db show attendance-system
   ```
   Copy the URL (it will look like `libsql://attendance-system-xxxxx.turso.io`)

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard

1. **Push your code to GitHub/GitLab/Bitbucket**
2. **Go to Vercel Dashboard**: https://vercel.com/dashboard
3. **Click "Add New Project"**
4. **Import your repository**
5. **Configure the project**:
   - Framework Preset: Other
   - Root Directory: Leave as default (or set to project root)
   - Build Command: `cd frontend && npm install && npm run build`
   - Output Directory: `frontend/build`

6. **Add Environment Variables**:
   - `TURSO_DATABASE_URL`: Your Turso database URL (from Step 1)
   - `TURSO_AUTH_TOKEN`: Your Turso database token (from Step 1)

7. **Click Deploy**

### Option B: Deploy via Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Set Environment Variables**:
   ```bash
   vercel env add TURSO_DATABASE_URL
   # Paste your Turso database URL when prompted
   
   vercel env add TURSO_AUTH_TOKEN
   # Paste your Turso database token when prompted
   ```

5. **Redeploy with environment variables**:
   ```bash
   vercel --prod
   ```

## Step 3: Verify Deployment

1. Visit your Vercel deployment URL (provided after deployment)
2. Go to the "Users" page and add your 11 participants
3. Check the Dashboard to ensure everything works

## Important Notes

### Database Setup

- **Local Development**: For local development, continue using the backend server with SQLite (run `npm run dev` from the root directory)
- **Production**: Vercel uses Turso (libSQL) which is SQLite-compatible, so your data structure remains the same

### API Routes

All API routes are automatically available at `/api/*`:
- `/api/users` - User management
- `/api/days` - Daily queue management
- `/api/gifts` - Gift tracking
- `/api/stats` - Statistics

### Environment Variables

Make sure to set these in Vercel:
- `TURSO_DATABASE_URL`: Your Turso database URL
- `TURSO_AUTH_TOKEN`: Your Turso authentication token

### Custom Domain

After deployment, you can add a custom domain in the Vercel dashboard under your project settings.

## Troubleshooting

### Database Connection Issues

If you see database errors:
1. Verify your `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` are set correctly
2. Check that your Turso database is active
3. Verify your Turso token has the correct permissions

### Build Errors

If the build fails:
1. Check that all dependencies are in `package.json`
2. Verify the build command is correct
3. Check Vercel build logs for specific errors

### API Not Working

If API routes return errors:
1. Check that the `/api` directory is in the project root
2. Verify environment variables are set
3. Check Vercel function logs for errors

## Alternative: Using Vercel Postgres

If you prefer PostgreSQL over Turso:

1. **Add Vercel Postgres** in your Vercel project dashboard
2. **Update `api/db.js`** to use PostgreSQL instead of libSQL
3. **Update SQL queries** to use PostgreSQL syntax (mostly compatible with SQLite)

However, Turso (libSQL) is recommended as it's SQLite-compatible and requires minimal changes.

## Support

For issues or questions:
- Vercel Docs: https://vercel.com/docs
- Turso Docs: https://docs.turso.tech
- Project GitHub: https://github.com/shahadul878
