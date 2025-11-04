# Wisp — User Stories

## Epic 1: Voice Capture System

### US-1.1: Quick Voice Capture
**As a** busy user with a sudden idea  
**I want to** open Wisp and start recording in under 2 seconds  
**So that** I can capture my thought before I forget it

**Acceptance Criteria:**
- App has quick-access button on home screen
- Tapping button immediately activates microphone
- Visual feedback shows recording is active (waveform animation)
- Can access from app menu/widget (stretch)
- Works from locked screen notification (stretch)

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 5

---

### US-1.2: Live Transcription Feedback
**As a** user recording a voice note  
**I want to** see my words appear on screen as I speak  
**So that** I know my voice is being captured correctly

**Acceptance Criteria:**
- Transcription text appears in real-time as user speaks
- Text updates with <500ms latency from speech
- Clear visual indication of transcription in progress
- User can see if they need to speak louder/clearer

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 8

---

### US-1.3: Simple Recording Controls
**As a** user capturing an idea  
**I want to** easily stop, pause, or cancel my recording  
**So that** I have control over what gets captured

**Acceptance Criteria:**
- Clear "Stop" button to finish recording
- "Cancel" button discards recording
- Optional: "Pause" for longer thoughts
- Confirmation dialog for cancel action
- Keyboard doesn't appear during voice capture

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 3

---

## Epic 2: AI Parsing & Intelligence

### US-2.1: Automatic Task Parsing
**As a** user who just captured a voice note  
**I want to** have AI automatically extract key task details  
**So that** I don't have to manually structure my idea

**Acceptance Criteria:**
- AI extracts: title, description, priority, deadline
- Parsing happens within 2 seconds of recording stop
- User sees structured task preview
- Original transcript is preserved alongside parsed data
- Works for natural speech patterns (e.g., "Remind me to...")

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 13

**Example:**
- Input: "Remind me to call mom tomorrow afternoon about her birthday"
- Output:
  - Title: "Call mom"
  - Description: "Discuss birthday plans"
  - Deadline: Tomorrow 2:00 PM
  - Priority: Medium

---

### US-2.2: Multi-Interpretation for Ambiguity
**As a** user with an unclear or vague idea  
**I want to** see multiple interpretations of what I might have meant  
**So that** I can choose the correct interpretation without re-recording

**Acceptance Criteria:**
- When AI confidence is <80%, show 2-3 interpretations
- Each interpretation shows confidence score
- User can select preferred interpretation with single tap
- Interpretations are meaningfully different (not just variations)
- Falls back to single interpretation if confidence is high

**Priority:** P1 (High - Key Differentiator)  
**Story Points:** 13

**Example:**
- Input: "Fix the deployment thing"
- Interpretations:
  1. [85%] "Fix deployment pipeline CI/CD issue"
  2. [70%] "Fix deployment documentation"
  3. [60%] "Fix deployment rollback script"

---

### US-2.3: Context-Aware Priority Detection
**As a** user who uses urgency words in speech  
**I want to** AI to automatically detect priority levels  
**So that** urgent tasks are flagged appropriately

**Acceptance Criteria:**
- Detects keywords: "urgent", "ASAP", "important", "low priority", etc.
- Assigns priority: High, Medium, Low
- Shows priority with visual indicators (color, icon)
- User can override AI-assigned priority

**Priority:** P1 (High)  
**Story Points:** 5

---

### US-2.4: Natural Language Deadline Parsing
**As a** user who speaks deadlines naturally  
**I want to** AI to understand phrases like "tomorrow" or "next Friday"  
**So that** I don't have to use specific date formats

**Acceptance Criteria:**
- Parses relative dates: "tomorrow", "next week", "in 3 days"
- Parses specific dates: "December 15th", "Friday"
- Parses times: "afternoon", "by 5pm", "morning"
- Handles ambiguity: "next Monday" (this week or next?)
- Converts to specific datetime for storage

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 8

---

## Epic 3: Task Review & Refinement

### US-3.1: Review Parsed Tasks
**As a** user who just captured an idea  
**I want to** review the AI's interpretation before finalizing  
**So that** I can catch any mistakes or make adjustments

**Acceptance Criteria:**
- Shows parsed task in clean, readable format
- Displays: title, description, priority, deadline, category
- Shows confidence scores for each field
- Original transcript visible for reference
- Can proceed to edit or send directly

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 5

---

### US-3.2: Voice-Based Task Refinement
**As a** user reviewing a parsed task  
**I want to** make changes using my voice instead of typing  
**So that** I can stay in voice-first mode

**Acceptance Criteria:**
- "Refine" button activates voice mode
- User can say changes: "Make it high priority", "Change deadline to Friday"
- AI updates task fields based on voice command
- Shows what changed with before/after comparison
- Can make multiple refinements in one session

**Priority:** P1 (High - Key Differentiator)  
**Story Points:** 13

**Example:**
- Original: "Email client — Medium priority — Tomorrow"
- Voice refinement: "Actually make it urgent and due by end of day"
- Updated: "Email client — High priority — Today 5:00 PM"

---

### US-3.3: Manual Task Editing
**As a** user who prefers traditional editing  
**I want to** manually edit task fields with keyboard  
**So that** I have precise control when needed

**Acceptance Criteria:**
- Each field is tappable to edit
- Standard text input for title, description
- Dropdown/picker for priority
- Date/time picker for deadlines
- Changes save automatically
- Can switch between voice and manual editing

**Priority:** P1 (High)  
**Story Points:** 5

---

### US-3.4: Task List View
**As a** user with multiple captured ideas  
**I want to** see all my "wisps" in a list  
**So that** I can review and manage them

**Acceptance Criteria:**
- List shows all captured wisps
- Displays: title, timestamp, status (pending/sent/failed)
- Sort by: newest first, priority, deadline
- Tap to view details
- Swipe actions: delete, send now
- Badge shows count of pending wisps

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 8

---

## Epic 4: Notion Integration (MCP)

### US-4.1: Send Task to Notion
**As a** user who uses Notion for task management  
**I want to** send my parsed task directly to Notion  
**So that** it integrates with my existing workflow

**Acceptance Criteria:**
- "Send to Notion" button in review screen
- Task creates new page in configured Notion database
- Maps fields: title → page title, description → body, etc.
- Sets Notion properties: deadline, priority, tags
- Original transcript included as note
- Success confirmation message

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 13

---

### US-4.2: Notion Workspace Selection
**As a** user with multiple Notion workspaces  
**I want to** choose which workspace and database to send tasks to  
**So that** tasks go to the right place

**Acceptance Criteria:**
- Settings screen to configure Notion connection
- List available workspaces and databases
- Set default database for quick send
- Can override default on per-task basis
- Validates connection before allowing send

**Priority:** P1 (High)  
**Story Points:** 8

---

### US-4.3: Intelligent Database Routing
**As a** user with multiple Notion databases (Work, Personal, School)  
**I want to** AI to automatically choose the right database  
**So that** work tasks don't go to personal databases

**Acceptance Criteria:**
- AI analyzes task content to determine category
- User can set rules: keywords → specific database
- Shows suggested database with confidence score
- User can accept or override suggestion
- Learns from user corrections over time (stretch)

**Priority:** P2 (Medium - Stretch Goal)  
**Story Points:** 13

---

### US-4.4: Failed Send Retry
**As a** user whose Notion integration fails  
**I want to** task to be saved locally and retried automatically  
**So that** I don't lose my captured idea

**Acceptance Criteria:**
- Failed sends marked with error status
- Tasks stored in retry queue
- Automatic retry on next app open
- Manual "Retry Now" button
- Shows error message explaining failure
- Works offline: queues for when online

**Priority:** P1 (High)  
**Story Points:** 8

---

## Epic 5: Configuration & Preferences

### US-5.1: Skip Review Mode
**As a** power user who trusts AI parsing  
**I want to** skip the review step and send directly to Notion  
**So that** I can capture and send in under 5 seconds

**Acceptance Criteria:**
- Setting: "Auto-send to Notion" toggle
- When enabled, tasks send immediately after parsing
- Still stored locally for audit trail
- Can review sent tasks later in history
- Option to set confidence threshold (only auto-send if >90%)

**Priority:** P2 (Medium - Stretch Goal)  
**Story Points:** 5

---

### US-5.2: Default Priority Configuration
**As a** user who mostly captures medium-priority tasks  
**I want to** set my default priority level  
**So that** AI starts with my preferred baseline

**Acceptance Criteria:**
- Settings option: Default priority (High/Medium/Low)
- AI uses default when no priority keywords detected
- User can still override on per-task basis
- Separate defaults for work vs. personal (stretch)

**Priority:** P2 (Medium - Stretch Goal)  
**Story Points:** 3

---

### US-5.3: Preferred Databases per Category
**As a** user with organized Notion workspaces  
**I want to** set which database each category goes to by default  
**So that** my tasks are automatically organized

**Acceptance Criteria:**
- Settings: Map categories → Notion databases
- Categories: Work, Personal, School, Shopping, Health, etc.
- AI suggests category, uses mapped database
- Can add custom categories
- Export/import settings for backup

**Priority:** P2 (Medium - Stretch Goal)  
**Story Points:** 8

---

## Epic 6: Offline & Sync

### US-6.1: Offline Voice Capture
**As a** user in an area with no internet  
**I want to** still capture voice notes  
**So that** I don't lose ideas when offline

**Acceptance Criteria:**
- Voice recording works without internet
- Audio stored locally
- Shows "Offline" indicator
- Transcription/parsing queued for when online
- User notified when processing completes

**Priority:** P2 (Medium - Stretch Goal)  
**Story Points:** 13

---

### US-6.2: Background Sync
**As a** user who captures many tasks  
**I want to** my wisps to sync automatically in background  
**So that** I always have the latest data

**Acceptance Criteria:**
- Syncs to Supabase when app is open
- Background sync when app is closed (iOS/Android limits apply)
- Conflict resolution: server wins unless user has unsaved edits
- Shows sync status indicator
- Manual "Sync Now" button

**Priority:** P2 (Medium - Stretch Goal)  
**Story Points:** 13

---

## Epic 7: Mobile UX Enhancements

### US-7.1: Android Widget Quick Capture
**As an** Android user  
**I want to** add a Wisp widget to my home screen  
**So that** I can capture ideas with one tap

**Acceptance Criteria:**
- Widget shows microphone icon
- Tapping widget immediately starts capture
- Works from any home screen
- Different widget sizes (1x1, 2x1, 2x2)
- Shows recent wisp count badge

**Priority:** P2 (Medium - Stretch Goal)  
**Story Points:** 13

---

### US-7.2: Dark Mode Support
**As a** user who prefers dark interfaces  
**I want to** Wisp to support dark mode  
**So that** it's comfortable to use at night

**Acceptance Criteria:**
- Follows system dark mode setting
- Manual override in settings
- All screens support dark mode
- Maintains readability and contrast
- Smooth transition between modes

**Priority:** P2 (Medium)  
**Story Points:** 5

---

### US-7.3: Haptic Feedback
**As a** mobile user  
**I want to** feel haptic feedback for key actions  
**So that** I have tactile confirmation

**Acceptance Criteria:**
- Vibration when recording starts/stops
- Subtle haptic on button presses
- Different patterns for success/error
- Can disable in settings
- Respects system haptic settings

**Priority:** P3 (Low - Polish)  
**Story Points:** 3

---

## Epic 8: Error Handling & Edge Cases

### US-8.1: Microphone Permission Handling
**As a** first-time user  
**I want to** clear guidance when granting microphone permission  
**So that** I understand why it's needed

**Acceptance Criteria:**
- Explains why mic permission is needed
- Graceful handling if permission denied
- Link to settings to re-enable
- Can use app in text-only mode if no mic access
- Shows helpful error messages

**Priority:** P0 (Critical - Core MVP)  
**Story Points:** 5

---

### US-8.2: Network Error Recovery
**As a** user experiencing connectivity issues  
**I want to** be notified when actions fail  
**So that** I can retry or save for later

**Acceptance Criteria:**
- Clear error messages for network failures
- Differentiates between: no internet, API down, timeout
- Offers retry button
- Auto-retry with exponential backoff
- Saves data locally until successful

**Priority:** P1 (High)  
**Story Points:** 8

---

### US-8.3: Poor Audio Quality Handling
**As a** user in a noisy environment  
**I want to** be warned if my audio quality is poor  
**So that** I can re-record if needed

**Acceptance Criteria:**
- Detects background noise, low volume
- Shows warning during recording
- Suggests re-recording if confidence is very low
- Option to boost audio (software gain)
- Can proceed anyway if user chooses

**Priority:** P2 (Medium)  
**Story Points:** 8

---

## Non-Functional User Stories

### US-NF-1: Fast Performance
**As a** user on an older phone  
**I want to** Wisp to respond quickly  
**So that** it doesn't slow down my idea capture

**Acceptance Criteria:**
- App launch < 2 seconds
- Voice capture starts < 500ms after tap
- UI remains responsive during transcription
- No jank or stuttering in animations
- Works on devices 3+ years old

**Priority:** P1 (High)  
**Story Points:** N/A

---

### US-NF-2: Data Privacy
**As a** privacy-conscious user  
**I want to** know my voice data is handled securely  
**So that** I trust the app with sensitive information

**Acceptance Criteria:**
- Clear privacy policy
- Audio only sent to AI service, not stored permanently
- Transcripts stored locally by default
- Option to delete all data
- Explains what data goes to OpenAI/Gemini

**Priority:** P1 (High)  
**Story Points:** N/A

---

### US-NF-3: Accessibility
**As a** user with accessibility needs  
**I want to** Wisp to support accessibility features  
**So that** everyone can use voice capture

**Acceptance Criteria:**
- VoiceOver/TalkBack support
- High contrast mode
- Adjustable text sizes
- Screen reader friendly labels
- Keyboard navigation (where applicable)

**Priority:** P2 (Medium)  
**Story Points:** N/A

---

## Story Priority Legend

- **P0 (Critical)**: Must have for MVP demo
- **P1 (High)**: Important for good user experience
- **P2 (Medium)**: Stretch goals, nice to have
- **P3 (Low)**: Polish, future iterations

## Story Points Scale

- **1-2**: Simple, few hours
- **3-5**: Moderate, 1-2 days
- **8**: Complex, 3-4 days
- **13**: Very complex, 1 week+
- **21+**: Epic, needs breakdown

---

**Total MVP Story Points (P0)**: ~95 points  
**Total with P1**: ~175 points  
**Total with all stories**: ~245 points

**Team Velocity Estimate**: With 5 developers over 5 weeks = ~40 points/week  
**Recommended Scope**: Focus on P0 + select P1 stories = ~120-150 points
