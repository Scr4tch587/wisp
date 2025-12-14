# Wisp Domain Model

This document outlines the core entities, their attributes, and relationships within the Wisp system.

## Conceptual Class Diagram

```mermaid
classDiagram
    class User {
        +UUID id
        +String email
        +Preferences preferences
        +createWisp()
        +listWisps()
        +configureIntegration()
    }

    class Wisp {
        +UUID id
        +UUID user_id
        +String original_transcript
        +String audio_url
        +DateTime created_at
        +WispStatus status
        +List~Interpretation~ interpretations
        +Interpretation selected_interpretation
        +refine(voice_instruction)
        +export()
    }

    class Interpretation {
        +String title
        +String description
        +Priority priority
        +DateTime deadline
        +String category
        +Float confidence_score
        +List~String~ tags
    }

    class Preferences {
        +Priority default_priority
        +Boolean skip_review
        +Boolean dark_mode
        +Map~String, String~ category_db_mapping
    }

    class IntegrationConfig {
        +UUID id
        +UUID user_id
        +String provider
        +String access_token
        +String workspace_id
        +String default_target_id
        +Boolean is_active
        +validate()
    }

    class WispStatus {
        <<enumeration>>
        CAPTURED
        TRANSCRIBING
        PARSED
        REVIEW_PENDING
        SYNCING
        COMPLETED
        FAILED
    }

    class Priority {
        <<enumeration>>
        HIGH
        MEDIUM
        LOW
    }

    User "1" -- "0..*" Wisp : creates
    User "1" -- "1" Preferences : has
    User "1" -- "0..*" IntegrationConfig : manages
    Wisp "1" -- "0..*" Interpretation : has
    Wisp "1" -- "1" WispStatus : tracks
    Interpretation "1" -- "1" Priority : uses
```

## Entity Descriptions

### User
The end-user of the application. In the MVP, this is primarily a local representation, but structured to support future cloud syncing and multi-user support.

### Wisp
The core unit of the system—a captured idea or task. It represents the lifecycle of a thought from raw audio to a structured entity exported to an external system.
- **original_transcript**: The verbatim text transcribed from the user's voice.
- **audio_url**: Reference to the stored audio file (local or cloud).
- **status**: The current state of the Wisp processing pipeline.

### Interpretation
A structured understanding of a Wisp derived by the AI. Since natural language is ambiguous, a single Wisp may yield multiple interpretations (e.g., "Call Pat" could mean Pat at work or Pat the friend).
- **confidence_score**: A 0.0-1.0 value indicating how sure the AI is about this specific interpretation.
- **category**: The detected domain (e.g., Work, Personal, Shopping).

### IntegrationConfig
Stores the credentials and settings for external productivity platforms (e.g., Notion).
- **provider**: The name of the external service (e.g., "Notion", "Jira").
- **default_target_id**: The ID of the default database or project where items should be sent.

### Preferences
User-specific settings that customize the behavior of the app.
- **skip_review**: If true, high-confidence Wisps are automatically exported without user confirmation.

## Data Dictionary

| Entity | Attribute | Type | Description |
| :--- | :--- | :--- | :--- |
| **Wisp** | `id` | UUID | Unique identifier. |
| | `original_transcript` | Text | The raw text from speech-to-text. |
| | `created_at` | DateTime | Timestamp of creation. |
| | `status` | Enum | Current state (see WispStatus). |
| **Interpretation** | `title` | Text | Short summary or action item title. |
| | `priority` | Enum | High, Medium, or Low. |
| | `deadline` | DateTime | Extracted due date/time. |
| | `confidence` | Float | 0.0 to 1.0 certainty score. |
| **IntegrationConfig** | `provider` | String | "Notion", "Jira", etc. |
| | `access_token` | String | Encrypted OAuth token or API key. |
