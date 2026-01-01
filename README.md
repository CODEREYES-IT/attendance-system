# Gift Collection Attendance System

A web-based attendance system for tracking gift collection among 11 people. Each person collects 10 gifts daily (one from each of the other 10 people), with a daily rotating queue system and historical record tracking.

## Features

- **User Management**: Add and manage 11 participants
- **Daily Queue System**: Automatic sequential rotation of collection order
- **Gift Tracking**: Track who sent gifts to whom each day
- **Dashboard**: View current queue, completion status, and statistics
- **History**: View past days' records and gift transactions
- **Monthly Data Storage**: All data is saved for historical reference

## Technology Stack

- **Backend**: Node.js with Express
- **Frontend**: React
- **Database**: SQLite

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The backend server will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000` and automatically proxy API requests to the backend.

## Usage

1. **Add Users**: Go to the "Users" page and add all 11 participants
2. **View Dashboard**: The main dashboard shows today's queue and allows you to track gifts
3. **Select Your User**: Choose your user from the dropdown on the dashboard
4. **Track Gifts**: Check the boxes next to people you've sent gifts to
5. **View History**: Check the History page to see past days' records

## Daily Queue System

The queue rotates automatically each day:
- Day 1: Person 1 collects first, Person 2 second, etc.
- Day 2: Person 2 collects first, Person 3 second, etc.
- And so on...

This ensures fair rotation where everyone gets a turn to collect first.

## API Endpoints

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Days
- `GET /api/days/today` - Get or create today's queue
- `GET /api/days` - Get all days
- `GET /api/days/:date` - Get day by date

### Gifts
- `GET /api/gifts/today` - Get today's gifts
- `GET /api/gifts/day/:dayId` - Get gifts for a day
- `POST /api/gifts` - Record a gift sent
- `DELETE /api/gifts/:id` - Delete a gift record

### Statistics
- `GET /api/stats/today` - Get today's statistics
- `GET /api/stats/range?startDate=&endDate=` - Get statistics for date range
- `GET /api/stats/month?year=&month=` - Get monthly statistics

## Database

### Local Development
The SQLite database (`attendance.db`) is automatically created in the backend directory. It contains three tables:

- **users**: Stores participant information
- **days**: Stores daily queue information
- **gifts**: Stores gift transaction records

### Production (Vercel)
For Vercel deployment, the system uses Turso (libSQL), a SQLite-compatible cloud database. See [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md) for deployment instructions.

## Deployment

### Vercel Deployment
This application is configured for deployment on Vercel. See [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md) for detailed instructions.

Quick steps:
1. Set up a Turso database (free tier available)
2. Deploy to Vercel via GitHub or CLI
3. Add environment variables: `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`

## Author

H M Shahadul Islam
- GitHub: https://github.com/shahadul878
- Email: shahadul.islam1@gmail.com
