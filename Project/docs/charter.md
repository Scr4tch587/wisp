# Wisp: AI-Powered Voice-First Idea Capture System — Project Charter

## Project title
Wisp: AI-Powered Voice-First Idea Capture System

**Tagline**: "Capture fleeting thoughts before they vanish"

## Project overview
Build a mobile-first idea capture application that eliminates friction in personal productivity through voice-first interaction, AI-powered parsing, and seamless integration with existing productivity ecosystems. When users have important ideas or tasks, traditional text-based input creates cognitive load—typing on mobile is slow, context-switching breaks focus, and critical thoughts are lost. Wisp solves this through instant voice capture, real-time AI transcription, intelligent parsing with multi-interpretation support, and direct integration with productivity platforms via the Model Context Protocol (MCP).

## Vision
Enable users to capture, refine, and organize their ideas in under 5 seconds using only their voice, with AI handling the transformation from speech to structured, actionable tasks that automatically sync to their existing productivity tools.

## Goals and objectives

### Core Objectives
- Develop a React Native mobile application (via Expo) with quick-access voice capture accessible in <2 seconds from any context
- Implement real-time voice-to-text transcription with streaming audio processing to minimize perceived latency
- Build an AI conversation system that:
  - Parses user voice input into structured task data (title, description, priority, deadline)
  - Generates multiple confidence-weighted interpretations when input is ambiguous
  - Supports conversational refinement of captured tasks without requiring text input
- Design a robust client-server architecture with:
  - Mobile client (React Native/Expo)
  - Backend API service (FastAPI/Python)
  - AI service integration (OpenAI Realtime API or Google Gemini Live)
  - External productivity tool integration via MCP (Model Context Protocol)
- Store task data as structured JSON with full transcript preservation for auditability and refinement
- Implement MCP-based integration with productivity platforms (Notion primary target, Atlassian stretch goal)
- Establish production-grade software engineering practices:
  - Feature branch workflow with mandatory code review
  - Comprehensive test coverage for critical paths (target: 70%+)
  - Detailed API documentation (auto-generated via FastAPI)
  - Issue tracking and project management via GitLab

### Technical Learning Objectives
- Demonstrate proficiency in distributed systems design with clear separation of concerns
- Build a service-oriented architecture where mobile client consumes backend API, backend orchestrates AI/MCP services
- Apply modern mobile development patterns including state management and offline-first design
- Integrate external AI services with proper error handling and graceful degradation
- Implement the Model Context Protocol as a standard interface for productivity tool integration

## Scope

### In Scope — MVP (Minimum Viable Product)
- Voice capture interface with quick-access entry points (app menu, potential widget if time permits)
- Real-time voice-to-text transcription via AI service with live feedback
- AI parsing to extract task components:
  - Title, description, priority, deadline hints
  - Example: "Remind me to call mom tomorrow afternoon" → title: "Call mom", deadline: tomorrow 2pm, priority: medium
- Multiple interpretation generation when AI detects ambiguity:
  - Example: "Fix the thing" → AI generates ["Fix bug #123", "Fix deployment", "Fix documentation"]
- Local storage of "wisps" (captured ideas) with full transcript + metadata
- Task review/refinement interface with voice-based editing capability
- Basic MCP integration with Notion for task organization
  - Minimum: create Notion page/database entry with parsed task data
  - Stretch: intelligent routing to correct Notion database based on task type

### In Scope — Extended Features (Stretch Goals)
- Conversational refinement mode with multi-turn dialogue
- Advanced MCP integration: multiple platforms (Atlassian Jira/Confluence), intelligent routing
- User preference configuration:
  - Skip review mode (urgent tasks go straight to destination)
  - Default priority levels
  - Preferred Notion databases per task category
- Widget/notification quick-access for Android
- Offline mode with sync queue

### In Scope — Development Infrastructure
- Git workflow with feature branches, merge requests, mandatory peer review
- Automated testing suite (Jest for frontend, pytest for backend)
- Documentation: API specs (auto-generated), architecture diagrams, user guide
- Issue tracking via GitLab Issues with proper labeling

### Out of Scope
- Web interface (mobile-only for this phase; web could be future work)
- Multi-user accounts with authentication (single-user local app for MVP)
- Advanced NLP models or custom model training (leveraging OpenAI/Gemini APIs)
- Custom MCP server development (using existing MCP servers)
- Production deployment to app stores (development/demo build only)
- CI/CD pipeline (automated testing locally; CI/CD is stretch goal if time permits)

## Technical architecture

```mermaid
graph TB
    subgraph Mobile["Mobile Client (React Native/Expo)"]
        direction TB
        Capture["Voice Capture UI<br/>• Quick access entry<br/>• Live transcription<br/>• Optimistic updates"]
        Review["Task Review Interface<br/>• Wisp list view<br/>• Confidence indicators<br/>• Voice-based refinement"]
        LocalState["Local State Management<br/>• React Context/Zustand<br/>• Supabase client<br/>• Offline-first design"]
        
        Capture --> LocalState
        Review --> LocalState
    end
    
    subgraph Backend["Backend API (FastAPI)"]
        direction TB
        Routes["HTTP/WebSocket Endpoints<br/>• POST /capture<br/>• POST /refine<br/>• GET/PUT/DELETE /wisps<br/>• POST /send-to-notion"]
        Services["Service Layer<br/>• Audio processing<br/>• AI orchestration<br/>• Prompt engineering<br/>• MCP client management"]
        
        Routes --> Services
    end
    
    subgraph AILayer["AI Service Layer"]
        AI["OpenAI Realtime API<br/>or<br/>Google Gemini Live<br/><br/>• Speech-to-text<br/>• Task parsing<br/>• Conversation management"]
    end
    
    subgraph MCPLayer["MCP Integration Layer"]
        direction LR
        NotionMCP["Notion MCP Server"]
        AtlassianMCP["Atlassian MCP<br/>(stretch)"]
        
        NotionMCP --> NotionAPI["Notion API"]
        AtlassianMCP --> JiraAPI["Jira API"]
    end
    
    DB[("Supabase PostgreSQL<br/><br/>• Wisps table<br/>• User preferences<br/>• Sync state")]
    
    Mobile <-->|"HTTP/WebSocket"| Backend
    LocalState -.->|"Real-time sync"| DB
    Services --> AI
    Services --> MCPLayer
    Services --> DB
    
    style Mobile fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    style Backend fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    style AILayer fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    style MCPLayer fill:#e8f5e9,stroke:#388e3c,stroke-width:2px
    style DB fill:#fff9c4,stroke:#f9a825,stroke-width:2px
```

### System Components

```
Mobile Client (React Native/Expo)
├── Voice Capture UI
│   ├── Quick access entry
│   ├── Live transcription display
│   └── Optimistic updates
├── Task Review Interface
│   ├── Wisp list view
│   ├── Confidence indicators
│   └── Voice-based refinement
└── Local State Management
    ├── React Context/Zustand
    ├── Supabase client
    └── Offline-first design

Backend API (FastAPI)
├── HTTP/WebSocket Endpoints
│   ├── POST /capture
│   ├── POST /refine
│   ├── GET/PUT/DELETE /wisps
│   └── POST /send-to-notion
└── Service Layer
    ├── Audio processing
    ├── AI orchestration
    ├── Prompt engineering
    └── MCP client management

AI Service Layer
└── OpenAI Realtime API or Google Gemini Live
    ├── Speech-to-text
    ├── Task parsing
    └── Conversation management

MCP Integration Layer
├── Notion MCP Server → Notion API
└── Atlassian MCP (stretch) → Jira API

Database (Supabase PostgreSQL)
├── Wisps table
├── User preferences
└── Sync state
```

### Data Flow: Capturing a Wisp

1. **Voice Capture**: User taps quick-access button → mic activates → audio streams to backend via WebSocket (or chunked HTTP POST)

2. **Transcription**: Backend forwards audio to OpenAI Realtime API (or Gemini Live) → transcription streams back to client → user sees words appear as they speak

3. **Parsing**: Once user stops speaking (silence detection or manual stop), AI analyzes transcript:
   - Extract structured data: `{title, description, priority, deadline, category}`
   - If ambiguous, generate 2-3 confidence-weighted interpretations
   - Example: "Fix the bug" → 80% confidence: "Fix bug #127", 60% confidence: "Fix deployment bug"

4. **Storage**: Save to Supabase as JSON:
   ```json
   {
     "id": "uuid",
     "transcript": "original spoken text",
     "parsed_versions": [
       {"title": "...", "confidence": 0.8, "priority": "high", ...},
       {"title": "...", "confidence": 0.6, "priority": "medium", ...}
     ],
     "timestamp": "ISO-8601",
     "status": "pending_review",
     "audio_url": "optional S3 link"
   }
   ```
   Full transcript preserved for auditability and future re-parsing

5. **Review** (optional, user-configurable): User sees parsed interpretations in review screen → can select best interpretation OR use voice to refine → "Actually make it high priority and due Friday" → AI updates parsed data

6. **Integration**: User confirms → backend calls MCP layer → MCP translates to Notion API format → creates page in appropriate database with properties (title, deadline, priority) → adds original transcript as note

### Technology Stack

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| Mobile Client | React Native (Expo) | Cross-platform (iOS/Android), rapid development, strong ecosystem for audio/UI |
| Backend API | FastAPI (Python) | Async/await native, automatic OpenAPI docs, WebSocket support, fast to develop |
| AI Integration | OpenAI Realtime API or Gemini Live | Streaming voice I/O, low latency, strong parsing capabilities, well-documented |
| MCP Integration | Model Context Protocol SDK | Standard protocol for LLM-tool interaction, future-proof, growing ecosystem |
| Database | Supabase (PostgreSQL) | Managed Postgres, real-time subscriptions, auth (if needed later), easy setup |
| Version Control | GitLab | Integrated issues, MRs, project management |
| Testing | Jest (frontend), pytest (backend) | Industry standard, good documentation, CI-friendly |

**Note**: FastAPI auto-generates OpenAPI/Swagger documentation → self-documenting API

## Stakeholders
- Project team (5 developers with defined roles)
- End users seeking friction-free idea capture
- Future contributors and maintainers

## Success criteria

### Functional MVP
- User can capture voice idea via mobile app
- AI transcribes and parses into structured task with confidence scores
- User can review parsed interpretations
- Task successfully sends to Notion with correct data
- Entire flow works in live demo without errors

### Technical Depth
- Clean separation of concerns (client/server/services)
- Proper error handling and edge cases considered
- MCP integration demonstrates understanding of service protocols
- Code is readable, well-structured, and follows best practices

### Software Engineering Rigor
- All features go through MR process with peer review (minimum 1 approval)
- Test coverage >70% on backend critical paths
- Git history shows clear feature development and collaboration
- Documentation is complete and helpful for future developers

### Demo Quality
- Smooth end-to-end demo: voice → AI parsing → Notion integration
- Shows multi-interpretation feature for ambiguous input
- Handles at least one edge case gracefully
- Professional presentation explaining architecture and technical decisions

## Timeline & milestones

**Total Duration**: 5 weeks

| Week | Milestone | Key Deliverables | Critical Path Items |
|------|-----------|------------------|---------------------|
| **Week 1** | Foundation | • GitLab repo structure<br>• Architecture doc<br>• Dev environment setup (Expo, FastAPI, Supabase)<br>• API design mockup | All team members must have local dev running |
| **Week 2** | Core Capture Flow | • Mobile voice capture UI<br>• Backend audio endpoint<br>• OpenAI/Gemini integration (basic)<br>• Supabase schema + basic CRUD | Voice → transcription pipeline working |
| **Week 3** | AI Parsing & Storage | • AI parsing logic with confidence scoring<br>• Multi-interpretation generation<br>• JSON storage schema implemented<br>• Task review UI (basic) | Parsing quality is critical here |
| **Week 4** | MCP Integration & Refinement | • Notion MCP integration<br>• Send-to-Notion flow<br>• Voice-based refinement (stretch)<br>• Error handling + edge cases | MCP → Notion must work for demo |
| **Week 5** | Polish & Documentation | • Comprehensive testing<br>• Bug fixes<br>• User guide with demo video<br>• Final presentation prep<br>• Code cleanup | Demo readiness is priority |

## Roles and responsibilities

| Role | Responsibilities |
|------|------------------|
| **Project Lead** | Architecture decisions, final MR approvals, scope management, stakeholder communication |
| **Mobile Developer** | React Native UI, voice capture interface, state management, Supabase integration |
| **Backend Developer** | FastAPI routes, audio processing pipeline, business logic, testing |
| **AI Integration Lead** | OpenAI/Gemini API integration, prompt engineering, parsing logic, confidence scoring |
| **MCP/Integration Specialist** | MCP protocol implementation, Notion API integration, error handling |

### Collaborative Responsibilities (All Team Members)
- Participate in code reviews (minimum 1 approval required per MR)
- Write tests for implemented features
- Document complex logic and API changes
- Attend weekly team meetings (async standup in GitLab also acceptable)
- Contribute to architecture and design discussions

## Development workflow

### Git Branching Strategy
```
main (protected, only accepts MRs from develop)
  ├── develop (protected, requires MR approval)
      ├── feature/voice-capture-ui
      ├── feature/backend-api-setup
      ├── feature/ai-parsing-logic
      ├── feature/mcp-notion-integration
      ├── feature/task-review-interface
      ├── feature/supabase-setup
      └── feature/testing-infrastructure
```

### Merge Request (MR) Requirements
- Minimum 1 peer review approval before merge to develop
- All tests passing locally (CI/CD stretch goal if time permits)
- No merge conflicts with target branch
- Description includes: what changed, why, how to test
- Documentation updated if API or architecture changes

### Testing Standards
- Unit tests for all business logic functions (parsing, data transformation)
- Integration tests for API endpoints (use FastAPI TestClient)
- Manual testing checklist for critical user flows:
  - Voice capture → transcription → parsing → storage
  - Review → refinement → send to Notion
- Target: 70%+ code coverage on backend (use pytest-cov)

### Code Quality
- Follow PEP 8 for Python, ESLint/Prettier for JavaScript
- Meaningful variable names, comments for complex logic
- Keep functions small and focused (single responsibility principle)

## Constraints & assumptions
- Single-user application for MVP; multi-user support is future work
- Requires active internet connection for AI and MCP services
- Voice capture assumes reasonable audio quality (standard phone microphone)
- Using managed services (Supabase, OpenAI/Gemini, Expo) to accelerate development
- MCP protocol is emerging standard; may require adaptation as protocol evolves
- Budget allocation: ~$20-50 for AI API usage during development and demo

## Risks

| Risk | Impact | Probability | Mitigation Strategy |
|------|--------|-------------|---------------------|
| AI API rate limits/costs | Medium | Low | Use OpenAI tier 1 (higher limits), budget ~$20-50 for demo/dev, implement retry logic |
| MCP integration complexity | High | Medium | Start with direct Notion API if MCP too complex, pivot to MCP as stretch goal |
| Voice capture latency/quality | Medium | Low | Use Expo's expo-av library (battle-tested), test on real devices early, implement loading states |
| Scope creep | High | Medium | Strict MVP enforcement: voice → parse → Notion is core. Weekly scope check-ins. |
| Team member availability | Low | Low | Pair programming for knowledge sharing if someone blocked |
| Git merge conflicts | Low | Medium | Small, frequent merges; clear module boundaries; communicate in MRs about overlapping work |
| OpenAI/Gemini API downtime | Medium | Low | Graceful degradation: store audio locally, process when service returns, show user error state |
| Supabase learning curve | Low | Low | Excellent documentation; setup takes <1 hour |

## Deliverables

### Documentation
- Project Charter (`docs/charter.md`) — this document
- Requirements Specification (`docs/requirements.md`) — detailed functional/non-functional requirements
- Architecture Design Document (`docs/architecture.md`) — system diagrams, API specs, data models
- Test Plan (`docs/test_plan.md`) — test cases, coverage goals, QA procedures
- User Guide (`docs/user_guide.md`) — how to use Wisp (with screenshots/video)
- Developer Setup Guide (`docs/dev_setup.md`) — environment configuration, dependencies, local setup

### Code Deliverables
- **Mobile Application** — React Native/Expo project with all UI components (`/wisp-mobile` directory)
- **Backend Service** — FastAPI server with voice processing, AI integration, MCP orchestration (`/wisp-backend` directory)
- **Test Suite** — automated tests for critical functionality
  - Target: 70%+ coverage on backend business logic
  - Frontend: test critical user flows (capture, review, send)
- **API Documentation** — auto-generated via FastAPI, supplemented with usage examples

### Process Deliverables
- Git repository with structured commit history and meaningful commit messages
- Merge requests with code reviews for all features (minimum 1 approval required)
- Issue tracking — feature requests, bugs, technical debt tracked in GitLab Issues

## Example user flow

**Scenario**: Sarah is walking to class and remembers she needs to schedule office hours.

1. **Capture** (5 seconds):
   - Pulls out phone, taps Wisp quick-access button
   - Says: "Remind me to email Professor Chen about office hours tomorrow before 2pm"
   - Sees transcription appear live, taps "Done"

2. **Parse** (2 seconds):
   - AI analyzes: identifies task ("Email Professor Chen"), deadline (tomorrow 2pm), context (office hours)
   - Generates primary interpretation + backup if name is ambiguous

3. **Review** (Optional, 10 seconds):
   - Sarah sees: "Email Professor Chen re: office hours — Due: Tomorrow 2:00 PM"
   - Looks good, taps "Send to Notion"

4. **Integration** (3 seconds):
   - Wisp calls MCP → Notion
   - Creates entry in Sarah's "University Tasks" database
   - Sets deadline, adds note with original transcript

**Result**: Sarah's idea captured in <20 seconds with zero typing. Task now in her Notion workflow, won't be forgotten.

---

## Technical references

### Key Technologies & Documentation
- **React Native/Expo**: https://docs.expo.dev
- **FastAPI**: https://fastapi.tiangolo.com
- **OpenAI Realtime API**: https://platform.openai.com/docs/guides/realtime
- **Google Gemini Live**: https://ai.google.dev/gemini-api/docs/live
- **Model Context Protocol**: https://modelcontextprotocol.io
- **Notion API**: https://developers.notion.com
- **Supabase**: https://supabase.com/docs

### Architecture Patterns
- **Microservices Pattern**: Each component (mobile, backend, AI, MCP) is independently deployable
- **API Gateway Pattern**: Backend acts as gateway orchestrating downstream services
- **CQRS Lite**: Separation of capture (write) and review (read) concerns
- **Event-Driven**: Voice capture triggers pipeline of async operations

---

**Project Name**: Wisp  
**Team**: [Your Team Name]  
**Submission Date**: [Insert Date]

---

## Appendix A: Technical References

### Key Technologies & Documentation
- **React Native/Expo**: https://docs.expo.dev
- **FastAPI**: https://fastapi.tiangolo.com
- **OpenAI Realtime API**: https://platform.openai.com/docs/guides/realtime
- **Google Gemini Live**: https://ai.google.dev/gemini-api/docs/live
- **Model Context Protocol**: https://modelcontextprotocol.io
- **Notion API**: https://developers.notion.com
- **Supabase**: https://supabase.com/docs

### Architecture Influences
- **Microservices Pattern**: Each component (mobile, backend, AI, MCP) is independently deployable
- **API Gateway Pattern**: Backend acts as gateway orchestrating downstream services
- **CQRS Lite**: Separation of capture (write) and review (read) concerns
- **Event-Driven**: Voice capture triggers pipeline of async operations

---

## Appendix B: Example User Flow

**Scenario**: Sarah is walking to class and remembers she needs to schedule office hours with her professor.

1. **Capture** (5 seconds):
   - Pulls out phone, taps Wisp quick-access button
   - Says: "Remind me to email Professor Chen about office hours tomorrow before 2pm"
   - Sees transcription appear live, taps "Done"

2. **Parse** (2 seconds):
   - AI analyzes: identifies task ("Email Professor Chen"), deadline (tomorrow 2pm), context (office hours)
   - Generates primary interpretation + backup if name is ambiguous

3. **Review** (Optional, 10 seconds):
   - Sarah sees: "Email Professor Chen re: office hours — Due: Tomorrow 2:00 PM"
   - Looks good, taps "Send to Notion"

4. **Integration** (3 seconds):
   - Wisp calls MCP → Notion
   - Creates entry in Sarah's "University Tasks" database
   - Sets deadline, adds note with original transcript

**Result**: Sarah's idea captured in <20 seconds with zero typing. Task now in her Notion workflow, won't be forgotten.

---

(End of charter)

