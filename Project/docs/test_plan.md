# Wisp - Test Plan

**Project**: Wisp - AI-Powered Voice-First Idea Capture System
**Version**: 1.0.0
**Date**: 2025-12-18
**Test Framework**: pytest with pytest-cov

---

## 1. Introduction

### 1.1 Purpose

This document outlines the testing strategy for the Wisp application, detailing what will be tested, how it will be tested, and what success criteria must be met before release.

### 1.2 Scope

**In Scope**:
- Backend API endpoints (REST + WebSocket)
- Business logic services (Wisps, Auth, AI)
- Database operations (Supabase integration)
- Authentication & authorization
- External integrations (OpenAI, Notion via MCP)
- Frontend critical user flows (manual testing)

**Out of Scope**:
- Performance/load testing (future consideration)
- Security penetration testing (future consideration)
- Mobile platform-specific testing (iOS/Android SDKs)
- Third-party service reliability (Supabase, OpenAI uptime)

### 1.3 Test Objectives

1. Achieve **≥70% code coverage** on backend codebase
2. Ensure **zero critical bugs** in production user flows
3. Validate **security** of authentication and authorization
4. Verify **data integrity** across database operations
5. Confirm **AI agent** generates wisps correctly
6. Test **integrations** with external services (Notion, OpenAI)

---

## 2. Test Strategy

### 2.1 Test Levels

| Level | Description | Tools | Responsibility |
|-------|-------------|-------|----------------|
| **Unit Tests** | Test individual functions/methods in isolation | pytest, unittest.mock | Developers |
| **Integration Tests** | Test API endpoints with business logic | pytest, TestClient | Developers |
| **System Tests** | Test complete user flows end-to-end | Manual + automated | QA Team / Developers |
| **Acceptance Tests** | Validate against user stories | Manual | Product Owner |

### 2.2 Test Types

- **Functional Testing**: Verify features work as specified
- **Regression Testing**: Ensure new changes don't break existing features
- **Security Testing**: Validate authentication, authorization, input validation
- **Usability Testing**: Manual frontend testing for UX issues
- **Integration Testing**: Verify external service integrations (Notion, OpenAI)

---

## 3. Test Cases

### 3.1 Authentication & Authorization

| ID | Test Case | Priority | Type | Status |
|----|-----------|----------|------|--------|
| AUTH-001 | Valid JWT token grants access to protected endpoints | HIGH | Unit | ✅ Implemented |
| AUTH-002 | Expired JWT token returns 401 Unauthorized | HIGH | Unit | ✅ Implemented |
| AUTH-003 | Malformed JWT token returns 401 Unauthorized | HIGH | Unit | ✅ Implemented |
| AUTH-004 | Forged JWT token (wrong signature) rejected | CRITICAL | Unit | ✅ Implemented |
| AUTH-005 | Missing Authorization header returns 401 | HIGH | Integration | ✅ Implemented |
| AUTH-006 | Invalid Bearer token format returns 401 | MEDIUM | Unit | ✅ Implemented |
| AUTH-007 | User ID correctly extracted from valid token | HIGH | Unit | ✅ Implemented |
| AUTH-008 | User cannot access wisps belonging to other users (403) | CRITICAL | Integration | ⚠️ TODO |
| AUTH-009 | Token with invalid audience claim rejected | HIGH | Unit | ✅ Implemented |
| AUTH-010 | Google OAuth flow creates user and returns valid token | MEDIUM | Manual | ⚠️ Manual Only |

**Coverage Goal**: 100% (CRITICAL for security)
**Current Coverage**: 100% ✅

---

### 3.2 Wisp Service (Business Logic)

| ID | Test Case | Priority | Type | Status |
|----|-----------|----------|------|--------|
| WISP-001 | Create new wisp with transcript and parsed versions | HIGH | Unit | ✅ Implemented |
| WISP-002 | List all wisps for authenticated user | HIGH | Unit | ✅ Implemented |
| WISP-003 | Get single wisp by ID returns correct wisp | MEDIUM | Unit | ✅ Implemented |
| WISP-004 | Get non-existent wisp returns None gracefully | MEDIUM | Unit | ✅ Implemented |
| WISP-005 | Update parsed version (title, description, priority) | HIGH | Unit | ✅ Implemented |
| WISP-006 | Delete wisp removes it from database | MEDIUM | Integration | ⚠️ TODO |
| WISP-007 | Generate wisp with empty transcript fails gracefully | LOW | Unit | ⚠️ TODO |
| WISP-008 | Wisp created_at timestamp is set automatically | LOW | Unit | ⚠️ TODO |
| WISP-009 | Wisp updated_at timestamp updates on edit | LOW | Unit | ⚠️ TODO |
| WISP-010 | Multiple parsed versions stored per wisp | MEDIUM | Unit | ⚠️ TODO |
| WISP-011 | Priority values limited to low/medium/high | LOW | Unit | ⚠️ TODO |
| WISP-012 | Status values limited to pending/in_progress/done | LOW | Unit | ⚠️ TODO |

**Coverage Goal**: 80%
**Current Coverage**: 56%

---

### 3.3 AI Service & Agent

| ID | Test Case | Priority | Type | Status |
|----|-----------|----------|------|--------|
| AI-001 | Agent configuration exists and is valid | HIGH | Unit | ✅ Implemented |
| AI-002 | System prompt is defined and non-empty | HIGH | Unit | ✅ Implemented |
| AI-003 | `generate_wisp` tool wrapper exists | HIGH | Unit | ✅ Implemented |
| AI-004 | `edit_parsed_version` tool wrapper exists | HIGH | Unit | ✅ Implemented |
| AI-005 | `list_recent_wisps` tool wrapper exists | MEDIUM | Unit | ✅ Implemented |
| AI-006 | Agent generates wisp from voice transcript | CRITICAL | Integration | ⚠️ TODO (live test) |
| AI-007 | AI correctly identifies task priority from tone | MEDIUM | Integration | ⚠️ TODO |
| AI-008 | AI extracts deadlines from natural language | HIGH | Integration | ⚠️ TODO |
| AI-009 | AI handles ambiguous input gracefully | MEDIUM | Integration | ⚠️ TODO |
| AI-010 | Multi-interpretation generation for complex tasks | LOW | Integration | ⚠️ TODO |
| AI-011 | Confidence score assigned to parsed versions | MEDIUM | Unit | ⚠️ TODO |
| AI-012 | System prompt includes all tool definitions | HIGH | Unit | ⚠️ TODO |

**Coverage Goal**: 60% (external AI calls heavily mocked)
**Current Coverage**: 35%

---

### 3.4 API Endpoints (REST)

| ID | Test Case | Priority | Type | Status |
|----|-----------|----------|------|--------|
| API-001 | `GET /` returns welcome message | LOW | Integration | ✅ Implemented |
| API-002 | `GET /health` returns {"status": "healthy"} | MEDIUM | Integration | ✅ Implemented |
| API-003 | `GET /api/v1/wisps` requires authentication | HIGH | Integration | ✅ Implemented |
| API-004 | `GET /api/v1/wisps` returns user's wisps only | CRITICAL | Integration | ✅ Implemented |
| API-005 | `POST /api/v1/wisps` creates new wisp with auth | HIGH | Integration | ✅ Implemented |
| API-006 | `POST /api/v1/wisps` without auth returns 401 | HIGH | Integration | ⚠️ TODO |
| API-007 | `GET /api/v1/wisps/{id}` returns correct wisp | MEDIUM | Integration | ⚠️ TODO |
| API-008 | `GET /api/v1/wisps/{invalid_id}` returns 404 | MEDIUM | Integration | ⚠️ TODO |
| API-009 | `PUT /api/v1/wisps/{id}` updates wisp status | MEDIUM | Integration | ⚠️ TODO |
| API-010 | `PUT /api/v1/wisps/{id}/parsed-versions/{vid}` updates parsed version | HIGH | Integration | ⚠️ TODO |
| API-011 | `DELETE /api/v1/wisps/{id}` deletes wisp | MEDIUM | Integration | ⚠️ TODO |
| API-012 | `POST /api/v1/notion/send` sends wisp to Notion | HIGH | Integration | ✅ Implemented (smoke) |
| API-013 | `POST /api/v1/notion/send` with invalid wisp_id returns 404 | MEDIUM | Integration | ⚠️ TODO |
| API-014 | `GET /api/v1/notion/databases` lists user's Notion DBs | LOW | Integration | ⚠️ TODO |

**Coverage Goal**: 70%
**Current Coverage**: 52% (wisps.py)

---

### 3.5 Voice/WebSocket API

| ID | Test Case | Priority | Type | Status |
|----|-----------|----------|------|--------|
| WS-001 | WebSocket connection established with valid token | CRITICAL | Integration | ⚠️ SKIPPED |
| WS-002 | WebSocket connection rejected with invalid token | CRITICAL | Integration | ⚠️ TODO |
| WS-003 | WebSocket sends `connected` event on successful auth | HIGH | Integration | ⚠️ TODO |
| WS-004 | Client sends audio chunks (`audio` event) | CRITICAL | Integration | ⚠️ TODO |
| WS-005 | Server sends transcript deltas during recording | HIGH | Integration | ⚠️ TODO |
| WS-006 | Server sends final transcript after user stops speaking | HIGH | Integration | ⚠️ TODO |
| WS-007 | Agent responds with audio PCM chunks | CRITICAL | Integration | ⚠️ TODO |
| WS-008 | `wisp_created` event sent after AI generates wisp | CRITICAL | Integration | ⚠️ TODO |
| WS-009 | `parsed_version_updated` event sent during live updates | MEDIUM | Integration | ⚠️ TODO |
| WS-010 | Client `commit` event triggers response generation | HIGH | Integration | ⚠️ TODO |
| WS-011 | WebSocket handles disconnection gracefully | HIGH | Integration | ⚠️ TODO |
| WS-012 | Multiple concurrent WebSocket connections per user | MEDIUM | Integration | ⚠️ TODO |
| WS-013 | Audio format validation (PCM16 only) | MEDIUM | Unit | ⚠️ TODO |
| WS-014 | Invalid audio data handled without crash | HIGH | Integration | ⚠️ TODO |

**Coverage Goal**: 70%
**Current Coverage**: 10% ⚠️ (CRITICAL PRIORITY)

---

### 3.6 Notion Integration (MCP)

| ID | Test Case | Priority | Type | Status |
|----|-----------|----------|------|--------|
| NOTION-001 | Send wisp to Notion creates new page | HIGH | Integration | ⚠️ Manual Only |
| NOTION-002 | Notion page includes wisp title, description, priority | HIGH | Integration | ⚠️ Manual Only |
| NOTION-003 | Notion page_id stored in wisp record after send | MEDIUM | Integration | ⚠️ TODO |
| NOTION-004 | Invalid Notion API key returns error | MEDIUM | Integration | ⚠️ TODO |
| NOTION-005 | Missing Notion database ID returns error | MEDIUM | Integration | ⚠️ TODO |
| NOTION-006 | List Notion databases returns accessible DBs | LOW | Integration | ⚠️ TODO |

**Coverage Goal**: 50% (external service, heavy mocking)
**Current Coverage**: 47%

---

### 3.7 Frontend Critical User Flows (Manual Testing)

| ID | Test Case | Priority | Type | Status |
|----|-----------|----------|------|--------|
| FE-001 | Sign up with email creates account | CRITICAL | Manual | ⚠️ TODO |
| FE-002 | Sign up with Google OAuth creates account | HIGH | Manual | ⚠️ TODO |
| FE-003 | Sign in with valid credentials succeeds | CRITICAL | Manual | ⚠️ TODO |
| FE-004 | Sign in with invalid credentials shows error | HIGH | Manual | ⚠️ TODO |
| FE-005 | Tap Siri Orb starts voice recording | CRITICAL | Manual | ⚠️ TODO |
| FE-006 | Voice recording produces transcript | CRITICAL | Manual | ⚠️ TODO |
| FE-007 | AI agent responds with audio | CRITICAL | Manual | ⚠️ TODO |
| FE-008 | Wisp auto-generated with title/description | CRITICAL | Manual | ⚠️ TODO |
| FE-009 | Edit wisp title and description auto-saves | HIGH | Manual | ⚠️ TODO |
| FE-010 | Change wisp priority updates correctly | MEDIUM | Manual | ⚠️ TODO |
| FE-011 | Change wisp status updates correctly | MEDIUM | Manual | ⚠️ TODO |
| FE-012 | Send to Notion button sends wisp successfully | HIGH | Manual | ⚠️ TODO |
| FE-013 | Delete wisp removes it from list | MEDIUM | Manual | ⚠️ TODO |
| FE-014 | View transcript modal shows conversation | MEDIUM | Manual | ⚠️ TODO |
| FE-015 | Settings → Voice changes AI voice variant | LOW | Manual | ⚠️ TODO |
| FE-016 | Settings → Integrations connects Notion | HIGH | Manual | ⚠️ TODO |

---

## 4. Test Environment

### 4.1 Backend Testing

**Environment**:
- OS: macOS (Darwin) / Linux (CI/CD)
- Python: 3.11+
- Database: Mocked Supabase client (unit tests), Live Supabase (integration tests - separate)
- AI: Mocked OpenAI responses (unit tests), Real OpenAI (manual testing only)

**Dependencies**:
```
pytest==8.3.4
pytest-asyncio==0.24.0
pytest-cov==6.0.0
httpx>=0.26,<0.28
unittest.mock (built-in)
```

### 4.2 Frontend Testing

**Environment**:
- Platform: iOS Simulator / Android Emulator / Expo Go
- Node: 18+
- Package Manager: bun

**Manual Testing Tools**:
- Expo Dev Client
- iOS Simulator (Xcode)
- Android Studio Emulator

---

## 5. Test Data

### 5.1 Test Users

| User Type | Email | Password | Purpose |
|-----------|-------|----------|---------|
| Standard User | `test@example.com` | `TestPass123!` | Basic wisp CRUD |
| Google OAuth User | `googleuser@gmail.com` | (OAuth) | OAuth flow testing |
| Multi-wisp User | `power@example.com` | `TestPass123!` | User with 50+ wisps |

### 5.2 Test Wisps

| Scenario | Transcript | Expected Title | Expected Priority |
|----------|------------|----------------|-------------------|
| Simple Task | "Remind me to call mom tomorrow" | "Call mom" | medium |
| Urgent Task | "URGENT: Fix production bug asap" | "Fix production bug" | high |
| Complex Task | "Draft a comprehensive Q4 planning deck with metrics, competitor analysis, and team updates for board meeting next week" | "Q4 planning deck prep" | high |
| Low Priority | "Maybe check out that new restaurant sometime" | "Check out new restaurant" | low |

---

## 6. Entry & Exit Criteria

### 6.1 Entry Criteria

Before testing begins:
- [ ] All code merged to `main` branch
- [ ] Backend dependencies installed (`pip install -r requirements.txt`)
- [ ] Frontend dependencies installed (`bun install`)
- [ ] `.env` files configured with test API keys
- [ ] Supabase test database populated with schema

### 6.2 Exit Criteria

Before release:
- [ ] **≥70% code coverage** achieved on backend
- [ ] **Zero critical bugs** (P0/P1) unresolved
- [ ] All **authentication tests** passing (100% coverage)
- [ ] All **core CRUD tests** passing (wisps create/read/update/delete)
- [ ] **Manual frontend flows** tested and documented
- [ ] **CI/CD pipeline** passing with all tests green
- [ ] **Test report** generated and reviewed
- [ ] **Demo video** recorded showing all user stories

---

## 7. Test Schedule

| Sprint | Focus Area | Test Deliverables |
|--------|------------|-------------------|
| Sprint 1 | Auth, Database, CRUD | Unit tests for auth & wisp service |
| Sprint 2 | Voice, WebSocket | WebSocket integration tests (partial) |
| Sprint 3 | AI Agent, Frontend | AI tool tests, manual frontend testing |
| Sprint 4 | Integrations, Polish | Notion tests, end-to-end flow tests |
| Sprint 5 | Final Testing | Achieve 70% coverage, regression testing, demo |

---

## 8. Defect Management

### 8.1 Bug Severity Levels

| Severity | Definition | Example | Response Time |
|----------|------------|---------|---------------|
| **P0 - Critical** | App unusable, data loss | Auth completely broken, database corruption | Immediate |
| **P1 - High** | Major feature broken | Voice recording doesn't work | 24 hours |
| **P2 - Medium** | Minor feature broken | Notion send fails | 3 days |
| **P3 - Low** | Cosmetic issue | UI alignment off | Next sprint |

### 8.2 Bug Tracking

- **Tool**: GitLab Issues
- **Labels**: `type::bug`, `priority::0` (critical) through `priority::3` (low)
- **Workflow**: Open → In Progress → Testing → Closed

---

## 9. Risks & Mitigation

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| External API downtime (OpenAI, Supabase) | HIGH | MEDIUM | Mock external calls in unit tests; graceful error handling |
| WebSocket testing complexity | HIGH | HIGH | Start with simple connection tests; expand iteratively |
| Low test coverage on voice module | HIGH | HIGH | Prioritize voice tests in Sprint 5; allocate dedicated time |
| CI/CD environment instability | MEDIUM | MEDIUM | Pin dependency versions; document setup process |
| Manual testing time constraints | MEDIUM | LOW | Focus on critical paths; automate where possible |

---

## 10. Automation Strategy

### 10.1 Automated Tests

**What to Automate**:
- ✅ All unit tests (auth, wisp service, AI agent tools)
- ✅ REST API integration tests
- ⚠️ WebSocket tests (in progress)
- ❌ Frontend UI tests (manual only for now)

### 10.2 CI/CD Integration

**GitLab CI Pipeline**:
```yaml
test:
  stage: test
  script:
    - cd src/backend
    - pip install -r requirements.txt
    - pytest -v --cov=app --cov-report=term --cov-report=html
    - if [ $(pytest --cov=app --cov-report=term | grep TOTAL | awk '{print $4}' | sed 's/%//') -lt 70 ]; then exit 1; fi
  artifacts:
    paths:
      - htmlcov/
    expire_in: 1 week
  coverage: '/TOTAL.*\s+(\d+%)$/'
```

---

## 11. Test Metrics

### 11.1 Key Metrics

| Metric | Target | Current | Status |
|--------|--------|---------|--------|
| Code Coverage | ≥70% | ~46% | ⚠️ Below target |
| Test Pass Rate | 100% | 97% (32/33) | ✅ Good (1 skipped) |
| Defect Density | <5 bugs per 1000 LOC | TBD | - |
| Test Execution Time | <5 min | 4.32s | ✅ Excellent |
| CI/CD Success Rate | ≥90% | 55% | ❌ Needs improvement |

### 11.2 Tracking

- **Coverage Reports**: Generated HTML report (`htmlcov/index.html`)
- **Test Results**: pytest JSON output
- **CI/CD**: GitLab Pipelines dashboard
- **Defects**: GitLab Issues with `type::bug` label

---

## 12. Responsibilities

| Role | Responsibilities |
|------|------------------|
| **Developers** | Write unit & integration tests; fix bugs; achieve coverage targets |
| **QA / Test Lead** | Manual testing; test plan maintenance; test report generation |
| **Product Owner** | Define acceptance criteria; validate user stories |
| **DevOps** | Maintain CI/CD pipeline; ensure test environment stability |

---

## 13. Appendices

### Appendix A: Test Execution Commands

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app --cov-report=term-missing

# Run specific test file
pytest tests/test_auth.py -v

# Generate HTML coverage report
pytest --cov=app --cov-report=html
open htmlcov/index.html

# Run tests and fail if coverage < 70%
pytest --cov=app --cov-fail-under=70
```

### Appendix B: Mocking External Services

**Supabase**:
```python
from unittest.mock import MagicMock
mock_supabase = MagicMock()
mock_supabase.table().select().execute.return_value.data = [...]
```

**OpenAI**:
```python
from unittest.mock import patch
with patch('openai.ChatCompletion.create') as mock_openai:
    mock_openai.return_value = {...}
```

---

**Document Status**: ✅ Complete
**Last Reviewed**: 2025-12-18
**Next Review**: Before final submission
