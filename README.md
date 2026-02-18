# PropertyDeko - Real Estate Website Backend Setup

## Overview
Full-stack real estate website with:
- ✅ Admin authentication
- ✅ Add/Edit/Delete properties (persisted in database)
- ✅ Lead capture with email notifications
- ✅ Responsive design
- ✅ MongoDB database

## Quick Start

### Step 1: Set Up MongoDB (Free)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a new cluster (free tier)
4. Click "Connect" and copy the connection string
5. Replace username/password in the string

### Step 2: Configure Environment

1. Go to `PropertyDeko-Backend` folder
2. Copy `.env.example` to `.env`
3. Fill in your values:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/property-deko?retryWrites=true&w=majority
   ADMIN_EMAIL=your-email@gmail.com
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   ```

### Step 3: Set Up Gmail (Optional - for email notifications)

1. Enable 2-factor authentication on your Gmail account
2. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Generate an app password for "Mail" on "Windows Computer"
4. Copy this password to `.env` as `EMAIL_PASSWORD`

### Step 4: Install Dependencies

Open PowerShell in `PropertyDeko-Backend` folder:

```powershell
npm install
```

### Step 5: Start Server

```powershell
npm start
```

You should see:
```
Server running on port 5000
MongoDB connected
```

### Step 6: Run Frontend

Open `index.html` in your browser (or use Live Server)

## Default Credentials

- Username: `admin`
- Password: `admin123`

## API Endpoints

### Public
- `POST /api/leads` - Submit lead
- `GET /api/properties` - Get all properties

### Admin Only (requires token)
- `POST /api/admin/login` - Admin login
- `POST /api/properties` - Add property
- `PUT /api/properties/:id` - Update property
- `DELETE /api/properties/:id` - Delete property
- `GET /api/leads` - Get all leads
- `DELETE /api/leads/:id` - Delete lead

## Deployment

### Option 1: Railway (Recommended)

1. Go to [Railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project
4. Connect to your GitHub repository
5. Add environment variables from `.env`
6. Deploy!

### Option 2: Render

1. Go to [Render.com](https://render.com)
2. Create new Web Service
3. Connect GitHub
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables
7. Deploy!

### Option 3: Heroku

```powershell
heroku login
heroku create your-app-name
git push heroku main
```

## Troubleshooting

**Port 5000 already in use:**
```powershell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**MongoDB connection error:**
- Check connection string in `.env`
- Ensure IP address is whitelisted in MongoDB Atlas

**Email not sending:**
- Verify Gmail app password
- Check spam folder

## Features

✅ Property management
✅ Lead capture
✅ Email notifications
✅ Admin authentication
✅ Persistent storage (MongoDB)
✅ Fully functional
✅ Mobile responsive

## Support

For issues, check:
1. Console errors (F12)
2. MongoDB Atlas dashboard
3. Ensure all `.env` variables are set

---

**Ready to deploy!** 🚀
