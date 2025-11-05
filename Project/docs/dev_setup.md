# Wisp - Developer Setup Guide

Complete guide for setting up the Wisp development environment on your local machine.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Structure](#project-structure)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Running the Full Stack](#running-the-full-stack)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- **Node.js** 18+ or **Bun** 1.0+ (for frontend)
- **Python** 3.11+ (for backend)
- **Docker** and **Docker Compose** (for containerized backend)
- **Git** (for version control)

### Mobile Development Tools

**For iOS (Mac only):**
- Xcode 14+
- iOS Simulator

**For Android:**
- Android Studio
- Android SDK
- Android Emulator

**For Physical Devices:**
- Expo Go app (iOS/Android)

### External Services

You'll need accounts and API keys for:

1. **OpenAI** - For AI-powered task parsing
   - Sign up at https://platform.openai.com
   - Create API key at https://platform.openai.com/api-keys
   - Add credits to your account

2. **Supabase** - For database and real-time sync
   - Sign up at https://supabase.com
   - Create a new project
   - Get your project URL and anon key

3. **Notion** (optional for MVP) - For task integration
   - Create integration at https://www.notion.so/my-integrations
   - Create a database and share it with your integration
   - Get integration token and database ID

## Project Structure

```
Project/
├── src/
│   ├── frontend/          # React Native mobile app
│   │   ├── app/          # Expo Router screens
│   │   ├── components/   # UI components
│   │   ├── services/     # API integrations
│   │   └── README.md     # Frontend documentation
│   └── backend/          # FastAPI backend
│       ├── app/
│       │   ├── api/      # Route handlers
│       │   ├── services/ # Business logic
│       │   └── models/   # Data models
│       ├── Dockerfile
│       └── README.md     # Backend documentation
└── docs/
    ├── charter.md
    ├── user_stories.md
    └── dev_setup.md      # This file
```

## Backend Setup

### Option 1: Docker (Recommended)

1. **Navigate to backend directory:**
```bash
cd Project/src/backend
```

2. **Copy environment template:**
```bash
cp .env.example .env
```

3. **Edit `.env` file:**
```bash
nano .env
```

Add your API keys:
```env
OPENAI_API_KEY=sk-your-openai-api-key
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=your-supabase-anon-key
NOTION_API_KEY=secret_your-notion-token
NOTION_DATABASE_ID=your-database-id
```

4. **Build and run with Docker:**
```bash
docker-compose up -d
```

5. **Verify backend is running:**
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{"status": "healthy"}
```

6. **View API documentation:**
Open http://localhost:8000/docs in your browser

### Option 2: Local Python Environment

1. **Navigate to backend directory:**
```bash
cd Project/src/backend
```

2. **Create virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your API keys
```

5. **Run the development server:**
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

6. **Verify backend is running:**
Visit http://localhost:8000/docs

## Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd Project/src/frontend
```

2. **Install dependencies:**

**Using bun (recommended):**
```bash
bun install
```

**Using npm:**
```bash
npm install
```

If you encounter npm permission issues, try:
```bash
npm cache clean --force
npm install --legacy-peer-deps
```

3. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env`:
```env
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

4. **Start the development server:**
```bash
bun start
# or
npm start
```

5. **Run on a platform:**

**iOS Simulator (Mac only):**
```bash
bun run ios
# or press 'i' in the Expo terminal
```

**Android Emulator:**
```bash
bun run android
# or press 'a' in the Expo terminal
```

**Web (for quick testing):**
```bash
bun run web
# or press 'w' in the Expo terminal
```

**Physical Device:**
1. Install Expo Go app from App Store / Play Store
2. Scan the QR code from terminal
3. App will load on your device

## Running the Full Stack

### Terminal 1: Backend
```bash
cd Project/src/backend
docker-compose up
# or
uvicorn app.main:app --reload
```

### Terminal 2: Frontend
```bash
cd Project/src/frontend
bun start
```

### Terminal 3: Run Mobile App
```bash
# After starting the Expo dev server
# Press 'i' for iOS
# Press 'a' for Android
# Or scan QR code with Expo Go
```

## Testing the Integration

### 1. Test Backend API

```bash
# Health check
curl http://localhost:8000/health

# Test voice capture
curl -X POST http://localhost:8000/api/v1/capture/ \
  -H "Content-Type: application/json" \
  -d '{"transcript": "Remind me to call mom tomorrow"}'
```

### 2. Test Frontend-Backend Connection

1. Open the mobile app
2. Navigate to the capture screen
3. Enter text: "Remind me to call mom tomorrow"
4. Check if the backend processes the request
5. View parsed task in review screen

### 3. Test Notion Integration

1. Set up Notion database with required properties
2. Configure `NOTION_API_KEY` and `NOTION_DATABASE_ID`
3. Send a task from the review screen
4. Verify it appears in your Notion database

## Testing

### Backend Tests

```bash
cd Project/src/backend
pytest
pytest --cov=app
```

### Frontend Tests

```bash
cd Project/src/frontend
bun test
# or
npm test
```

## Development Workflow

### Git Workflow

1. **Create feature branch:**
```bash
git checkout -b feature/your-feature-name
```

2. **Make changes and commit:**
```bash
git add .
git commit -m "feat: add voice capture functionality"
```

3. **Push and create merge request:**
```bash
git push origin feature/your-feature-name
```

### Code Quality

**Backend (Python):**
- Follow PEP 8
- Use type hints
- Write docstrings

**Frontend (TypeScript/JavaScript):**
- Follow ESLint rules
- Use TypeScript when possible
- Write meaningful component names

## Troubleshooting

### Backend Issues

**Docker not starting:**
```bash
docker-compose down
docker system prune -a
docker-compose up --build
```

**OpenAI API errors:**
- Check API key is valid
- Verify you have credits
- Check rate limits

**Database connection errors:**
- Verify Supabase URL and key
- Check network connectivity
- Ensure Supabase project is active

### Frontend Issues

**Metro bundler cache issues:**
```bash
bun start --clear
# or
npm start -- --clear
```

**Dependency installation errors:**
```bash
# Clear npm cache
rm -rf node_modules package-lock.json
npm cache clean --force
npm install --legacy-peer-deps

# Or use bun
rm -rf node_modules bun.lockb
bun install
```

**iOS Simulator not opening:**
```bash
# Open manually
open -a Simulator

# Or reset simulator
xcrun simctl erase all
```

**Android Emulator issues:**
1. Open Android Studio
2. Go to AVD Manager
3. Create/start emulator
4. Then run `bun run android`

**Can't connect to backend from mobile:**

For physical devices, update `.env`:
```env
# Replace localhost with your computer's IP
EXPO_PUBLIC_API_URL=http://192.168.1.X:8000/api/v1
```

Find your IP:
```bash
# Mac/Linux
ifconfig | grep inet
# Windows
ipconfig
```

### Common Errors

**"Network request failed":**
- Backend not running
- Wrong API URL in `.env`
- CORS issues (check backend ALLOWED_ORIGINS)

**"OpenAI API key not found":**
- `.env` file not loaded
- Check environment variable name
- Restart backend after changing `.env`

**"Notion integration error":**
- Integration not shared with database
- Wrong database ID
- Invalid API key

## Next Steps

1. **Review the documentation:**
   - Frontend: `Project/src/frontend/README.md`
   - Backend: `Project/src/backend/README.md`
   - Project Charter: `Project/docs/charter.md`
   - User Stories: `Project/docs/user_stories.md`

2. **Implement core features:**
   - Voice recording with expo-av
   - Real-time transcription
   - AI parsing improvements
   - Notion integration

3. **Test on real devices:**
   - Build with EAS
   - Test on iOS and Android
   - Gather feedback

## Resources

- [Expo Documentation](https://docs.expo.dev)
- [FastAPI Documentation](https://fastapi.tiangolo.com)
- [LangChain Documentation](https://python.langchain.com)
- [NativeWind Documentation](https://www.nativewind.dev)
- [react-native-reusables](https://reactnativereusables.com)
- [Notion API](https://developers.notion.com)

## Getting Help

- Check the troubleshooting section above
- Review the README files in frontend/backend
- Search existing GitLab issues
- Create a new issue with:
  - Clear description of the problem
  - Steps to reproduce
  - Error messages
  - Environment details

---

**Happy coding! 🚀**
