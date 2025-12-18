# Wisp User Manual

**Version**: 1.0.0
**Last Updated**: 2025-12-18
**Platform**: iOS & Android (via Expo/React Native)

---

## Table of Contents

1. [What is Wisp?](#what-is-wisp)
2. [Installation](#installation)
3. [Getting Started](#getting-started)
4. [Capturing Your First Wisp](#capturing-your-first-wisp)
5. [Reviewing and Editing Wisps](#reviewing-and-editing-wisps)
6. [Sending Wisps to Notion](#sending-wisps-to-notion)
7. [Settings & Customization](#settings--customization)
8. [Troubleshooting](#troubleshooting)
9. [Known Limitations](#known-limitations)
10. [Getting Help](#getting-help)

---

## What is Wisp?

**Wisp** is an AI-powered voice-first idea capture app that helps you:

- **Capture ideas instantly** using just your voice
- **Auto-generate structured tasks** with AI-powered parsing
- **Organize your thoughts** with titles, descriptions, priorities, and deadlines
- **Send to Notion** seamlessly to integrate with your existing workflow

Instead of fumbling with typing on your phone, just tap the purple orb, speak your idea, and let Wisp's AI handle the rest.

---

## Installation

### ⚠️ **INSTALLATION STATUS**

> **Current State**: The app is currently in development and not yet available on the App Store or Google Play Store.
>
> **How to Install** (as of Dec 2025):
> - **Option 1**: Download the **APK file** for Android (link will be provided when available)
> - **Option 2**: Use **Expo Go** for development/testing (requires developer setup)
>
> **This section will be updated** once the app is officially released.

### Prerequisites

- **Android**: Android 8.0 (Oreo) or higher
- **iOS**: iOS 13 or higher
- **Internet Connection**: Required for AI processing and Notion sync
- **Microphone**: Required for voice capture
- **Notion Account** (optional): For integration features

### Installation Steps (Future)

**For Android (APK Install)**:
1. Download the Wisp APK file from [LINK TO BE PROVIDED]
2. Open the downloaded file on your Android device
3. If prompted, allow installation from unknown sources
4. Tap "Install" and wait for completion
5. Open Wisp from your app drawer

**For iOS**:
> iOS installation instructions will be provided once TestFlight or App Store distribution is available.

**For Expo Go (Development/Testing)**:
1. Install "Expo Go" from the App Store or Google Play Store
2. Scan the QR code provided by the development team
3. The app will load on your device

---

## Getting Started

### First Launch

When you open Wisp for the first time, you'll be greeted with a sign-in screen.

![](Images/1.png)

**Creating Your Account**:

1. **Tap "Sign Up"** at the bottom of the screen
2. **Choose a sign-up method**:
   - **Email & Password**: Enter your email and create a password
   - **Continue with Google**: Sign in using your Google account
3. **Complete registration** and you'll be taken to the dashboard

**Signing In** (if you already have an account):

1. **Enter your email and password**
2. **Tap "Sign In"**
3. Or tap **"Continue with Google"** to use Google authentication

---

## Capturing Your First Wisp

The heart of Wisp is the **voice capture** feature. Here's how to use it:

### The Dashboard

After signing in, you'll see the **Dashboard** screen:

![](Images/2.png)

- **Purple animated orb** in the center (the Siri Orb)
- **Example prompt cards** below the orb
- **Hamburger menu** (three lines) in the top-left corner
- **Profile icon** in the top-right corner

### Step-by-Step: Capturing a Wisp

1. **Tap the purple orb** in the center of the screen
   - The orb will expand and start pulsing
   - You'll see "Listening..." text appear

![](Images/3.png)

2. **Speak your idea clearly**
   - Example: "Remind me to call mom tomorrow afternoon about her birthday"
   - Or: "Draft a Notion doc about Q1 launch strategy"
   - Speak naturally - the AI understands conversational language

3. **The AI responds**
   - The orb changes animation to "Speaking..."
   - You'll hear the AI's voice confirming your wisp
   - A transcript appears showing the conversation

4. **Automatic Processing**
   - Wisp's AI automatically creates a structured task with:
     - **Title**: Short summary (e.g., "Call mom")
     - **Description**: Full details including context
     - **Priority**: Low, Medium, or High
     - **Status**: Pending, In Progress, or Done

5. **Your wisp is saved!**
   - It appears at the top of your wisp list (accessible via the hamburger menu)
   - You can now review, edit, or send it to Notion

### Live Features During Capture

While recording, you can:

- **View Live Transcript**: Tap the chat bubble icon (top-right) to see the conversation text
- **Preview Your Wisp**: Tap the eye icon (top-right) to see the AI's interpretation in real-time

![](Images/4.png)

---

## Reviewing and Editing Wisps

### Accessing Your Wisps

1. **Tap the hamburger menu** (three lines in top-left)
2. A **sidebar drawer** slides out from the left
3. You'll see:
   - **"New Wisp" button** at the top
   - **List of recent wisps** below
   - **Settings shortcut** at the bottom

![](Images/6.png)

4. **Tap any wisp** to open it for editing

### Wisp Detail View

When you open a wisp, you'll see:

![](Images/6.png)

**Top Bar**:
- **Small purple orb** (top-left): Tap to return to capture mode
- **Wisp title** (center)
- **Three-dot menu** (top-right): Options for delete, transcript, send to Notion

**Content Area**:
- **Title** (editable): Tap to edit the wisp's title
- **Timestamp**: When the wisp was created/updated (e.g., "2m ago (2025-12-18)")
- **Priority badge**: Tap to change between Low/Medium/High
- **Status badge**: Tap to change between Pending/In Progress/Done
- **Description** (editable): The full wisp content with markdown support

### Editing a Wisp

1. **Edit the Title**:
   - Tap on the title text
   - Type your changes
   - Changes auto-save after 2 seconds

2. **Edit the Description**:
   - Tap on the description area
   - Type or paste your content
   - **Markdown Supported**: Use `**bold**`, `*italic*`, bullet lists, etc.
   - A **preview** appears below showing formatted text

3. **Change Priority**:
   - Tap the **Priority badge** (colored pill)
   - Select: Low (blue) / Medium (yellow) / High (red)

4. **Change Status**:
   - Tap the **Status badge** (colored pill)
   - Select: Pending (gray) / In Progress (indigo) / Done (green)

5. **Auto-Save**:
   - All edits automatically save 2 seconds after you stop typing
   - The wisp moves to the top of your list when updated

### Deleting a Wisp

1. **Open the wisp** you want to delete
2. **Tap the three-dot menu** (top-right)
3. **Select "Delete Wisp"**
4. Confirm the deletion (wisp is permanently removed)

---

## Sending Wisps to Notion

Wisp integrates with Notion to send your ideas directly to your workspace.

### Prerequisites

- A **Notion account** (free or paid)
- **Notion integration configured** in Wisp settings (see [Settings](#settings--customization))

### Sending a Wisp

1. **Open the wisp** you want to send
2. **Tap the three-dot menu** (top-right)
3. **Select "Send to Notion"** from the dropdown
4. You'll see a confirmation: **"Wisp sent to Notion successfully"**
5. The wisp is now available in your Notion database

### What Gets Sent

Wisp sends the following to Notion:
- **Title**: The wisp's title becomes the Notion page title
- **Description**: The full wisp content (with markdown formatting)
- **Priority**: Mapped to a Notion property
- **Original Transcript**: Included as a note for reference

### Verifying in Notion

1. Open your **Notion workspace**
2. Navigate to the database you configured in Wisp settings
3. You should see a new page with your wisp's title
4. Open it to see all the details

---

## Settings & Customization

Access settings by:
1. Opening the **hamburger menu** (sidebar)
2. Tapping **"Settings"** at the bottom

![](Images/7.png)

### Voice & Recording

**Path**: Settings → Voice & Recording

- **Voice Variant**: Choose the AI's voice
  - Solstice (Warm, North American)
  - Aurora (Calm, Canadian)
  - Vela (Crisp, British)
  - Lyra (Friendly, Australian)

- **Tone & Delivery**:
  - **Personality**: Balanced / Natural / Assertive
  - **Energy**: Soft / Neutral / Energetic

- **Recording Options**:
  - **Live Highlights**: Show summaries while recording (⚠️ not yet functional)
  - **Noise Suppression**: Reduce background noise

### Integrations

**Path**: Settings → Integrations

**Notion** (✅ Working):
- Connect your Notion account
- Select a default database for wisps
- Disconnect if needed

**Other Integrations** (⚠️ UI only, not yet functional):
- Slack
- Google Docs
- Linear
- Jira
- Google Workspace
- Apple Reminders

### Notifications

**Path**: Settings → Notifications

- **Push Notifications**: Enable/disable push alerts
- **Email Notifications**: Email summaries and updates
- **SMS Notifications**: Text message alerts (⚠️ not yet functional)

### Profile

![](Images/8.png)

**Path**: Settings → Profile (or tap profile icon in top-right)

- **Avatar**: Tap the camera icon to change your profile photo (⚠️ photo upload not yet functional)
- **Full Name**: Edit your display name
- **Email**: View/edit your email address
- **Change Password**: Update your account password (⚠️ not yet functional)

### Privacy & Data

**Path**: Settings → Privacy

> ⚠️ **Note**: Privacy settings UI exists but detailed controls are not yet fully implemented.

### About

**Path**: Settings → About

- **Version**: 1.0.0
- **Help**: Access help documentation
- **Privacy Policy**: View privacy policy
- **Terms of Service**: View terms of service
- **Feedback**: Send feedback to the development team

---

## Troubleshooting

### Common Issues

**Problem**: "Microphone permission denied"
- **Solution**: Go to your device's Settings → Apps → Wisp → Permissions → Enable Microphone

**Problem**: "Failed to send to Notion"
- **Possible Causes**:
  - Notion integration not configured
  - Internet connection lost
  - Notion database permissions incorrect
- **Solution**:
  1. Check your internet connection
  2. Verify Notion integration in Settings → Integrations
  3. Ensure the Notion database is shared with the Wisp integration

**Problem**: "Wisp not capturing my voice"
- **Check**:
  - Microphone permission is granted
  - Phone is not on silent/mute
  - Speak clearly within 1-2 feet of your device
  - Background noise is not too loud

**Problem**: "AI keeps interrupting me while speaking"
- **Possible Cause**: Silence detection threshold too sensitive
- **Solution**: This is controlled by the backend; contact support if persistent

**Problem**: "Changes to wisp not saving"
- **Check**:
  - Internet connection is active
  - Wait 2 seconds after typing for auto-save
  - Try manually closing and reopening the wisp

### Error Messages

**"Server configuration error: OPENAI_API_KEY is missing"**
- **Meaning**: Backend server is not configured properly
- **Action**: Contact the development team; this is a server-side issue

**"Authentication failed"**
- **Meaning**: Your session has expired
- **Action**: Sign out and sign back in

**"Network request failed"**
- **Meaning**: Cannot connect to the Wisp server
- **Action**: Check your internet connection; if persistent, the server may be down

---

## Known Limitations

> ⚠️ **NOTE**: The following features are planned but **not yet fully functional** in this version:

### Not Yet Implemented

1. **Text Chat Input**: The chat bar at the bottom of the screen is visible but does not send messages to the AI yet. Voice-only for now.

2. **Android Widget**: Home screen widget UI exists but does not function for quick capture yet.

3. **Integration Beyond Notion**: Slack, Google Docs, Linear, Jira, and other integrations show in the UI but are not connected to their respective services.

4. **Photo Upload**: Profile avatar camera button exists but does not allow photo selection yet.

5. **Password Change**: "Change Password" button in profile settings is not functional yet.

6. **Live Highlights**: Recording option toggle exists but feature is not active.

7. **SMS Notifications**: Toggle exists but SMS delivery is not implemented.

8. **Privacy Data Export**: Privacy settings UI exists but detailed data export controls are not yet available.

### Known Issues

- **Audio Playback**: AI voice responses may occasionally have brief pauses or gaps (this was resolved with creative buffering but may still occur on slower connections)

- **Widget Recording**: Android home screen widget does not currently trigger voice capture (will be addressed in future update)

- **Background Noise**: Noise suppression works but may struggle in very loud environments

---

## Getting Help

### In-App Help

- Go to **Settings → About → Help** for documentation links

### Feedback

- Go to **Settings → About → Feedback** to send bug reports or feature requests

### Contact

- **Email**: [Support email to be provided]
- **Documentation**: See `/docs` folder in the project repository for technical details

### For Developers

- See `docs/dev_setup.md` for development environment setup
- See `docs/charter.md` for project architecture and technical details

---

## Tips for Best Results

1. **Speak Clearly**: Enunciate your words and speak at a normal pace
2. **Quiet Environment**: Reduces background noise for better transcription
3. **Be Specific**: Instead of "do the thing", say "finish the Q4 report"
4. **Use Keywords**: Mention priorities ("urgent", "low priority") and deadlines ("tomorrow", "next Friday")
5. **Review Before Sending**: Always check the AI's interpretation before sending to Notion
6. **Markdown Formatting**: Use markdown in descriptions for better-looking Notion pages

---

## Appendix: Keyboard Shortcuts

> ⚠️ **Note**: Keyboard shortcuts are not yet implemented in the mobile app.

---

**End of User Manual**

*For technical documentation, see the `/docs` folder in the project repository.*

---

**Document Status**: ✅ Complete
**Screenshots**: ⚠️ Not included (text descriptions used)
**Installation**: ⚠️ Pending APK release
**Last Reviewed**: 2025-12-18
