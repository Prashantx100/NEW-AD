# Frontend-Backend API Integration

## Overview
The frontend is now fully integrated with the backend API. All authentication and data operations use real API calls.

## API Service (`src/services/api.js`)

A centralized API service provides functions for all backend endpoints:

### Authentication API
- `authAPI.register(userData)` - Register new user
- `authAPI.login(credentials)` - Login user
- `authAPI.logout()` - Logout user
- `authAPI.refresh()` - Refresh access token
- `authAPI.getMe()` - Get current user

### Other APIs
- `userAPI` - User management
- `hoardingAPI` - Hoarding operations
- `bookingAPI` - Booking operations
- `cityAPI` - City data
- `locationAPI` - Location data

## Configuration

### Environment Variables
Create a `.env` file in the frontend root:
```env
VITE_API_URL=http://localhost:3000/api
```

### CORS Setup
The backend is configured to accept requests from `http://localhost:5173` (Vite default). Update `backend/src/app.js` if using a different port.

## Authentication Flow

1. **Login/Register**: User submits credentials
2. **API Call**: Frontend calls `/api/auth/login` or `/api/auth/register`
3. **Token Storage**: Access token stored in localStorage
4. **Cookie Storage**: Refresh token stored in HTTP-only cookie (automatic)
5. **Auth Context**: User data stored in AuthContext
6. **Navigation**: User redirected based on role

## Updated Components

### AuthContext (`src/context/AuthContext.jsx`)
- Now uses real API calls
- Checks authentication on mount
- Provides `login`, `register`, `logout` functions
- Includes `isLoading` state

### LoginPage (`src/components/pages/LoginPage.jsx`)
- Uses `authAPI.login()` for login
- Uses `authAPI.register()` for registration
- Shows loading state during API calls
- Displays error messages from API
- Redirects based on user role

### Navbar (`src/components/layout/Navbar.jsx`)
- Logout now calls API to clear server-side tokens

## Error Handling

All API calls include error handling:
- Network errors are caught and displayed
- Server errors show user-friendly messages
- Invalid credentials show appropriate errors
- Token expiration triggers refresh or logout

## Testing

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd frontend && npm run dev`
3. Test registration: Create a new account
4. Test login: Login with credentials
5. Test protected routes: Access `/admin` or `/customer`

## Next Steps

To use other APIs in components:
```javascript
import { hoardingAPI, bookingAPI } from '../services/api';

// Get hoardings
const hoardings = await hoardingAPI.getAll({ is_available: true });

// Create booking
const booking = await bookingAPI.create({
  hoarding_id: 1,
  start_date: '2024-12-01',
  end_date: '2024-12-31',
  total_amount: 125000.00
});
```

