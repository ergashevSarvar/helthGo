# Telegram Bot Setup Guide

## Overview
This guide explains how to set up and use the Telegram bot (@mermaid_clinics_bot) for your education center application.

## Bot Information
- **Bot Username**: @mermaid_clinics_bot
- **Bot Token**: 8558392381:AAEtFP1QFiIrnLawdMhoXj2MZT6S9vp-bd0

## How It Works

### For New Users:
1. User starts the bot by typing `/start`
2. Bot asks user to share their phone number
3. User clicks "📱 Telefon raqamni ulashish" button
4. Bot receives phone number and sends a web app link
5. User clicks "🌐 Web Ilovani Ochish" button
6. Web app opens with phone number and Telegram ID as parameters
7. User is redirected to `/telegram/login` page
8. Backend automatically registers the user with:
   - Login: phone number
   - Password: phone number + "*" (bcrypt encoded)
   - User type: "student"
9. User is automatically logged in and redirected to **Telegram-specific dashboard** at `/telegram/dashboard`

### For Existing Users:
1. Same steps 1-7 as above
2. Backend finds existing user by phone number
3. User is automatically logged in and redirected to **Telegram-specific dashboard**

## Separate Dashboard System

The application now has **two separate dashboard systems**:

### 1. Main Web App Dashboard (`/dashboard`)
- For regular web users (admin, manager, teachers)
- Full-featured admin panel
- Complete course management
- User management features

### 2. Telegram Bot Dashboard (`/telegram/dashboard`)
- Specifically designed for Telegram users
- Mobile-optimized interface
- Student-focused features
- Simplified navigation
- Telegram-specific styling and UX

## Technical Implementation

### Backend Changes:
- Added Telegram Bot API dependencies
- Created `TelegramBotService` for handling bot interactions
- Added `TelegramController` for webhook handling
- Created `/api/auth/telegram-login` endpoint for Telegram authentication
- Added `findByPhone` method to `UserRepository`
- Modified `UserService` to handle Telegram user registration/authentication

### Frontend Changes:
- Added Telegram utilities in `utils/telegram.js`
- Created separate folder structure: `src/telegram/`
  - `telegram/pages/TelegramLogin.jsx` - Telegram-specific login page
  - `telegram/pages/TelegramDashboard.jsx` - Telegram-specific dashboard
  - `telegram/routes/TelegramRoutes.jsx` - Telegram routing system
  - `telegram/components/` - Future Telegram-specific components
- Modified main `Login.jsx` to redirect Telegram users to `/telegram/login`
- Added Telegram routes to main `AppRoutes.jsx`
- Implemented separate authentication flow for Telegram users

## Configuration

### Backend Configuration (application.yml):
```yaml
telegram:
  bot:
    token: 8558392381:AAEtFP1QFiIrnLawdMhoXj2MZT6S9vp-bd0
    username: mermaid_clinics_bot
    webhook-url: http://localhost:8080/api/telegram/webhook
    web-app-url: http://localhost:3000
```

### Security Configuration:
- Telegram auth endpoint is publicly accessible
- CORS configured for localhost:3000
- JWT tokens generated for authenticated users

## Testing

1. Start your backend server (Spring Boot)
2. Start your frontend server (React on localhost:3000)
3. Open Telegram and search for @mermaid_clinics_bot
4. Send `/start` command
5. Follow the authentication flow

## Production Deployment

For production deployment:
1. Update `web-app-url` in application.yml to your production domain
2. Set up HTTPS for both backend and frontend
3. Configure webhook URL to point to your production backend
4. Update CORS configuration for production domains

## Troubleshooting

### Common Issues:

#### 1. **Multiple Bot Instances Error**
```
Error: Conflict: terminated by other getUpdates request
```
**Solution:**
- Stop all running Spring Boot instances
- Wait 30 seconds
- Start only one instance
- The bot config now handles this gracefully

#### 2. **Invalid URL Error** 
```
Error: inline keyboard button URL is invalid: Wrong HTTP URL
```
**Solution:**
- ✅ **Fixed**: Now uses callback buttons instead of URL buttons
- When user clicks inline button → shows clickable web app link
- Works with HTTP localhost for development

#### 3. **Bot Flow (Updated)**:
1. User: `/start` → Phone request keyboard
2. User: *shares phone* → Keyboard removed
3. Bot: Shows inline button "🌐 Web Ilovani Ochish"
4. User: *clicks inline button* → Shows clickable web app link
5. User: *clicks link* → Opens React app

#### 4. **Other Issues:**
- **Bot not responding**: Check if the bot token is correct and the service is running
- **Authentication failing**: Check backend logs for detailed error messages
- **CORS errors**: Ensure frontend domain is added to CORS configuration

### Debug Endpoints:
- `GET /api/telegram/status` - Check if bot service is running
- Check backend console logs for detailed authentication flow information

### Development Notes:
- **HTTP URLs**: Not allowed in Telegram inline URL buttons
- **Solution**: Using callback buttons that show clickable links
- **Production**: Use HTTPS URLs for direct web app buttons
