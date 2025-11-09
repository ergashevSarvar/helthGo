# Telegram WebApp Setup Guide

## Issue: Bot Shows URL Instead of Opening WebApp Automatically

The current bot shows a clickable URL instead of opening the web app inside Telegram automatically. Here's how to fix this:

## Solution 1: Configure WebApp via BotFather (Recommended)

### Step 1: Set up WebApp with BotFather

1. **Open BotFather** in Telegram: `@BotFather`

2. **Create WebApp**:
   ```
   /newapp
   ```

3. **Select your bot**: `@mermaid_clinics_bot`

4. **Enter app details**:
   - **Title**: `Mermaid Clinics`
   - **Description**: `Education Center Management System`
   - **Photo**: Upload a logo (optional)
   - **Web App URL**: `http://localhost:3000` (for development)

5. **Get WebApp URL**: BotFather will give you a special WebApp URL

### Step 2: Update Bot Code to Use WebApp

Replace the current button implementation with:

```java
// Use inline keyboard with WebApp
InlineKeyboardMarkup keyboardMarkup = new InlineKeyboardMarkup();
List<List<InlineKeyboardButton>> keyboard = new ArrayList<>();

List<InlineKeyboardButton> row = new ArrayList<>();
InlineKeyboardButton webAppButton = new InlineKeyboardButton();
webAppButton.setText("🌐 Web Ilovani Ochish");

// Use the WebApp URL from BotFather
webAppButton.setUrl("https://t.me/mermaid_clinics_bot/app?startapp=" + phoneNumber + "_" + chatId);

row.add(webAppButton);
keyboard.add(row);
keyboardMarkup.setKeyboard(keyboard);
```

## Solution 2: Use Menu Button (Alternative)

### Set Menu Button via BotFather:

1. Go to `@BotFather`
2. Send `/mybots`
3. Select your bot
4. Choose `Bot Settings` → `Menu Button`
5. Set URL: `http://localhost:3000`

This adds a permanent "Menu" button that opens your web app.

## Solution 3: Use HTTPS for Production

For production, Telegram requires HTTPS URLs:

### Step 1: Deploy with HTTPS
- Use services like Vercel, Netlify, or Heroku for frontend
- Use Railway, Render, or similar for backend

### Step 2: Update Configuration
```yaml
telegram:
  bot:
    web-app-url: https://your-domain.com
```

### Step 3: Use Direct WebApp Button
```java
InlineKeyboardButton webAppButton = new InlineKeyboardButton();
webAppButton.setText("🌐 Open Web App");
webAppButton.setUrl("https://your-domain.com?phone=" + phoneNumber + "&telegram_id=" + chatId);
```

## Current Bot Flow (What You Have Now)

```
1. User: /start
2. Bot: Phone request keyboard
3. User: *shares phone*
4. Bot: Shows clickable URL link ❌
```

## Desired Bot Flow (What We Want)

```
1. User: /start
2. Bot: Phone request keyboard  
3. User: *shares phone*
4. Bot: Shows WebApp button ✅
5. User: *clicks button*
6. WebApp opens inside Telegram ✅
```

## Quick Fix for Development

Since you're using localhost (HTTP), the easiest solution is:

### Option A: Use ngrok for HTTPS
1. Install ngrok: `https://ngrok.com/`
2. Run: `ngrok http 3000`
3. Use the HTTPS URL in bot configuration

### Option B: Configure WebApp via BotFather
1. Follow "Solution 1" above
2. Use the special WebApp URL format

## Testing the Fix

1. **Stop current bot instance**
2. **Update bot code** with one of the solutions above
3. **Restart bot**
4. **Test flow**:
   - Send `/start`
   - Share phone
   - Click the button → Should open inside Telegram

## Expected Result

After implementing the fix:
- ✅ Button opens web app **inside Telegram**
- ✅ No manual URL copying needed
- ✅ Seamless user experience
- ✅ Automatic authentication works

Choose the solution that works best for your setup!
