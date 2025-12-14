# Wisp Use Cases

This document details the primary use cases for the Wisp system, derived from the Project Charter and User Stories.

## Actors

- **User**: The person creating and managing ideas.
- **AI Service**: External service (OpenAI/Gemini) responsible for transcription and natural language parsing.
- **Productivity Platform**: External system (e.g., Notion) where the final tasks are stored.
- **System**: The Wisp application (Mobile Client + Backend).

## Use Case Diagram

```mermaid
graph LR
    User((User))
    AI[/"AI Service"\]
    PP[/"Productivity Platform"\]

    subgraph System ["Wisp System"]
        direction TB
        UC1("Capture Voice Note")
        UC2("Parse & Interpret")
        UC3("Review & Refine")
        UC4("Export to Platform")
        UC5("Configure Integrations")
        UC6("View History")
    end

    User --> UC1
    UC1 -.->|include| UC2
    UC2 -->|requests analysis| AI
    User --> UC3
    UC3 -.->|triggers| UC4
    UC4 -->|sends data| PP
    User --> UC5
    User --> UC6

    %% Styling
    classDef actor fill:#f9f,stroke:#333,stroke-width:2px;
    class User,AI,PP actor;
    classDef usecase fill:#fff,stroke:#333,stroke-width:2px,rx:10,ry:10;
    class UC1,UC2,UC3,UC4,UC5,UC6 usecase;
```

## Detailed Use Cases

### UC-01: Capture Voice Note
**Primary Actor**: User  
**Goal**: Record a spoken idea and have it transcribed in real-time.  
**Preconditions**: User is logged in (or app is open locally), Microphone permission granted.

**Main Flow**:
1. User activates "Capture" mode (tap button or widget).
2. System starts recording audio and streams to **AI Service**.
3. **AI Service** returns real-time transcription.
4. System displays transcription text to User as they speak.
5. User stops recording (manual tap or silence detection).
6. System saves the raw Wisp (audio + transcript).

**Alternative Flows**:
- **Offline**: If network is unavailable, System records audio locally and queues transcription for later.
- **Silence**: If no speech detected for 5 seconds, System auto-stops.

---

### UC-02: Parse & Interpret Idea
**Primary Actor**: System (triggered by UC-01)  
**Goal**: Convert raw transcript into structured task data.

**Main Flow**:
1. System sends transcript to **AI Service** for analysis.
2. **AI Service** extracts fields: Title, Description, Priority, Deadline, Category.
3. **AI Service** generates one or more **Interpretations** with confidence scores.
4. System associates Interpretations with the Wisp.
5. If confidence is high (>80%), System selects the best interpretation as default.

**Exception Flows**:
- **Ambiguity**: If multiple interpretations have similar confidence, System flags Wisp for manual review.

---

### UC-03: Review & Refine Idea
**Primary Actor**: User  
**Goal**: Verify the AI's interpretation and make adjustments if necessary.  
**Preconditions**: Wisp has been parsed (UC-02).

**Main Flow**:
1. User views the "Review" screen for a Wisp.
2. System displays the selected Interpretation (Title, Deadline, etc.).
3. User accepts the details.
4. Use case ends (proceeds to UC-04).

**Alternative Flows (Refinement)**:
- **Voice Refinement**: User taps "Refine" and says "Make it high priority." System updates the Interpretation via AI.
- **Manual Edit**: User taps a field and types the correction.
- **Select Alternative**: User swipes to view and select a different AI-generated Interpretation.

---

### UC-04: Export to Productivity Platform
**Primary Actor**: System (triggered by UC-03)  
**Goal**: Send the structured task to the external tool (e.g., Notion).  
**Preconditions**: Integration is configured (UC-05).

**Main Flow**:
1. User confirms "Send to Notion" (or auto-send is enabled).
2. System maps Interpretation fields to **Productivity Platform** API format.
3. System sends data via MCP (Model Context Protocol).
4. **Productivity Platform** confirms creation.
5. System marks Wisp status as `COMPLETED`.

**Exception Flows**:
- **API Error**: If **Productivity Platform** is unreachable, System marks Wisp as `FAILED` and queues for retry.

---

### UC-05: Configure Integrations
**Primary Actor**: User  
**Goal**: Connect Wisp to external tools like Notion.

**Main Flow**:
1. User navigates to Settings > Integrations.
2. User selects a provider (e.g., Notion).
3. System initiates OAuth flow or requests API Key.
4. User authorizes access.
5. System fetches available workspaces/databases.
6. User selects a default database for tasks.
7. System saves **IntegrationConfig**.

---

### UC-06: View History
**Primary Actor**: User  
**Goal**: Access previously captured ideas.

**Main Flow**:
1. User navigates to the "History" or "Dashboard" view.
2. System displays list of Wisps sorted by date.
3. User can filter by status (Pending, Completed).
4. User can tap a Wisp to view details or retry a failed export.
