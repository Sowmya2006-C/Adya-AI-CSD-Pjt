# Campus Sustainability Dashboard

A gamified web application to encourage sustainable practices on campus. Users can participate in sustainability challenges, earn points, redeem rewards, and track their impact.

## Features

- **User Authentication**: Register, login, and manage user profiles
- **Sustainability Challenges**: Browse, join, and complete various sustainability challenges
- **Gamification**: Earn points, badges, and climb the leaderboard
- **Rewards System**: Redeem earned points for real-world rewards
- **Impact Tracking**: Monitor individual and collective sustainability impact
- **Admin Dashboard**: Manage challenges, review submissions, and analyze data

## Tech Stack

### Frontend
- React with Vite
- React Router for navigation
- TailwindCSS for styling
- Chart.js for data visualization

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- Express Validator for input validation

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Setup

1. Clone the repository
```bash
git clone https://github.com/yourusername/campus-sustainability-dashboard.git
cd campus-sustainability-dashboard
```

2. Install dependencies for both frontend and backend
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. Configure environment variables
   - Create a `.env` file in the backend directory based on the provided `.env.example`
   - Set your MongoDB connection string, JWT secret, and other configuration options

4. Seed the database with initial data (optional)
```bash
cd backend
npm run seed
```

## Running the Application

### Development Mode

1. Start the backend server
```bash
cd backend
npm run dev
```

2. Start the frontend development server
```bash
cd frontend
npm run dev
```

3. Access the application
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Production Mode

1. Build the frontend
```bash
cd frontend
npm run build
```

2. Start the production server
```bash
cd backend
npm start
```

## API Documentation

The API is organized around RESTful principles. Main endpoints include:

- `/api/auth` - Authentication routes
- `/api/users` - User management
- `/api/challenges` - Challenge management
- `/api/submissions` - Challenge submissions
- `/api/rewards` - Rewards management
- `/api/dashboard` - Dashboard statistics

Detailed API documentation can be found in the `/docs` directory.

## Deployment

### Deploying to Heroku

1. Create a new Heroku app
```bash
heroku create campus-sustainability-app
```

2. Add MongoDB add-on or configure environment variable for external MongoDB
```bash
heroku addons:create mongodb:sandbox
# OR
heroku config:set MONGODB_URI=your_mongodb_connection_string
```

3. Configure other environment variables
```bash
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set NODE_ENV=production
```

4. Deploy the application
```bash
git push heroku main
```

### Deploying to Vercel/Netlify (Frontend) and Render (Backend)

1. Deploy the backend to Render
   - Connect your GitHub repository
   - Set the build command: `npm install`
   - Set the start command: `npm start`
   - Configure environment variables

2. Deploy the frontend to Vercel or Netlify
   - Connect your GitHub repository
   - Set the build command: `cd frontend && npm install && npm run build`
   - Set the publish directory: `frontend/dist`
   - Configure environment variables including the backend API URL

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.