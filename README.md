# Wisp: AI-Powered Voice-First Idea Capture System 🎙️✨

**"Capture fleeting thoughts before they vanish"**

<div align="center">
  <img src="Project/src/frontend/assets/images/wisp_logo.png" alt="Wisp Logo" width="180"/>
  <br/>
  <br/>
  <a href="Project/docs/charter.md">Project Charter</a> •
  <a href="Project/docs/user_manual.md">User Manual</a> •
  <a href="Project/docs/dev_setup.md">Developer Setup</a> •
  <a href="Project/docs/test_report.md">Test Report</a>
</div>

---

## 🎓 About This Project

This repository hosts the source code for **Wisp**, our final group project for **SE 101** in the **Software Engineering** program at the **University of Waterloo**.

Originally developed on GitLab, we have ported it to GitHub to share our work with the community. Wisp was designed to eliminate the friction of capturing ideas on mobile devices by leveraging voice-first interaction and advanced AI agents.

## 🚀 Overview

Wisp is a mobile-first application that enables users to capture, refine, and organize ideas in under 5 seconds using only their voice. Unlike traditional voice recorders, Wisp uses **Real-time AI** to transcribe speech and intelligently parse it into structured tasks—automatically extracting titles, priorities, deadlines, and context—before syncing them directly to your productivity tools (like Notion).

### Key Features

*   **⚡ Instant Voice Capture:** Launch and record in under 2 seconds.
*   **🗣️ Real-time Transcription:** See your words appear instantly as you speak via WebSocket streaming.
*   **🧠 AI-Powered Parsing:** Automatically converts "Remind me to call Mom tomorrow" into a structured task:
    *   *Title:* Call Mom
    *   *Deadline:* Tomorrow, 9:00 AM
    *   *Priority:* Medium
*   **🔄 Multi-Interpretation:** If your intent is ambiguous, the AI generates multiple confidence-weighted interpretations for you to choose from.
*   **🔗 Notion Integration:** Seamlessly syncs parsed Wisps to your Notion databases using the Model Context Protocol (MCP).
*   **📱 Modern Mobile UI:** Built with React Native, Expo, and NativeWind for a polished iOS/Android experience.

## 📸 Screenshots

| **Voice Capture** | **Review & Refine** |
|:---:|:---:|
| <img src="Project/docs/Images/3.png" width="300" /> | <img src="Project/docs/Images/6.png" width="300" /> |


## 🛠️ Tech Stack

### Mobile Client
*   **Framework:** React Native (Expo SDK 52)
*   **Styling:** NativeWind (Tailwind CSS)
*   **Audio:** Expo Audio / WebSocket Streaming
*   **State:** React Context / Hooks

### Backend API
*   **Framework:** FastAPI (Python 3.11+)
*   **AI Service:** OpenAI Realtime API / Google Gemini Live
*   **Database:** Supabase (PostgreSQL)
*   **Integration:** Model Context Protocol (MCP) SDK

## 🏗️ Architecture

Wisp follows a modern service-oriented architecture:

1.  **Mobile Client:** Handles audio recording, chunking, and real-time UI updates.
2.  **Backend Gateway:** A FastAPI server that orchestrates WebSocket streams and manages state.
3.  **AI Service Layer:** Processes raw audio into transcripts and structured JSON objects.
4.  **MCP Layer:** Acts as a bridge to external productivity platforms (Notion, Jira, etc.).

For a deep dive into the system design, check out our [Domain Model](Project/docs/domain_model.md) and [Architecture Docs](Project/docs/charter.md).

## 🏃‍♂️ Getting Started

To run Wisp locally, please follow the detailed [Developer Setup Guide](Project/docs/dev_setup.md).

### Quick Summary

**1. Backend Setup**
```bash
cd Project/src/backend
cp .env.example .env
# Add your OPENAI_API_KEY and SUPABASE credentials
docker-compose up -d
```

**2. Frontend Setup**
```bash
cd Project/src/frontend
bun install
bun start
# Scan the QR code with Expo Go on your phone
```

## 📄 Documentation

We have included extensive documentation from our development process in the `Project/docs/` directory:

*   **[Project Charter](Project/docs/charter.md):** Vision, goals, and scope.
*   **[User Manual](Project/docs/user_manual.md):** Detailed guide on how to use the app.
*   **[Test Plan & Report](Project/docs/test_report.md):** Details on our testing strategy (achieving >70% backend coverage).
*   **[Sprint Retrospectives](Project/docs/sprint_retrospectives.md):** A log of our agile development cycle.

## 👥 The Team

**University of Waterloo - SE 101 - Team 2**

*   **William Yang:** [@Tankman61](https://github.com/Tankman61)
*   **Kai Zhang:** [@Scr4tch587](https://github.com/Scr4tch587)
*   **Arjun Virk:** [@virkvarjun](https://github.com/virkvarjun)
*   **John Petruzziello:** [@john-jpet](https://github.com/john-jpet)
*   **Gordon Zeng:** [@pasward](https://github.com/pasward)

---
