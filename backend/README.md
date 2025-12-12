# Far Car Fix - Backend API

AI-powered vehicle breakdown assistance backend system.

## Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB and Redis**
   ```bash
   # MongoDB (local)
   mongod

   # Redis (local)
   redis-server
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   ├── models/          # Database models
│   ├── controllers/     # Route controllers
│   ├── services/        # Business logic
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── server.ts        # Entry point
├── logs/                # Log files
├── package.json
└── tsconfig.json
```

## API Endpoints

- `GET /health` - Health check
- `GET /api` - API info

More endpoints will be added as development progresses.

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting issues

## Environment Variables

See `.env.example` for required environment variables.
