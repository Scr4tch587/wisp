# Missing Data & Assumptions

**Last Updated**: 2025-12-18

This document tracks what data/artifacts are **missing or assumed** in our project documentation. Use this as a checklist for completing documentation before final submission.

---

## 🔴 **MISSING - Critical for Rubric**

### 1. **Final Demo Video** (`demo.mp4`)
- **Status**: NOT CREATED YET
- **Required by**: Final submission
- **Location**: Should be in `docs/demo.mp4`
- **Requirements**: 2-4 min walkthrough of all user stories in action
- **Who**: Video recording in progress

### 2. **Sprint Review Presentation** (`review_presentation.pdf`)
- **Status**: OUTLINE CREATED (see `review_presentation_outline.md`)
- **Required by**: Final sprint review
- **Location**: Should be in `docs/review_presentation.pdf`
- **Content**: Summary of increment, velocity, stakeholder feedback

### 3. **Test Execution Proof** (for `test_report.md`)
- **Status**: PARTIAL - Using data from Dec 13, 2025 test run
- **Issue**: Current pytest run fails due to missing dependencies (`opentelemetry`)
- **Assumption**: Tests pass with 70%+ coverage when dependencies installed
- **Action Needed**: Run `pytest -v --cov=src/backend/app --cov-report=html` in clean environment
- **Marked in**: `test_report.md` - see "⚠️ Test Execution Notes" section

### 4. **v1.0 Git Tag**
- **Status**: NOT CREATED
- **Required by**: Rubric ("tagged v1.0 release")
- **Action Needed**: Run `git tag v1.0 && git push origin v1.0` before final submission

---

## 🟡 **ASSUMED - Based on Best Available Data**

### 1. **Installation Instructions** (in `user_manual.md`)
- **Current State**: App not yet built for distribution
- **Assumption**: Will be distributed as:
  - **APK** for Android (online install)
  - **Expo Go** for development/testing
- **Marked in**: `user_manual.md` - see "⚠️ INSTALLATION STATUS" section
- **Action Needed**: Update once APK is built

### 2. **Screenshots** (for `user_manual.md`)
- **Status**: NOT PROVIDED
- **Workaround**: Text descriptions used instead of images
- **Marked in**: `user_manual.md` - all screen descriptions are text-only
- **Action Needed**: Add screenshots or extract frames from demo video

### 3. **Known Bugs & Limitations** (in `user_manual.md`)
- **Based on**: Code exploration + user confirmation
- **Sources**:
  - Code comments (e.g., "NOT YET IMPLEMENTED" in dashboard.tsx)
  - User statements ("widget doesn't work", "AI audio playback was tricky")
- **Marked in**: `user_manual.md` - see "Known Limitations" section
- **May be incomplete**: Encourage testing to find more issues

### 4. **CI/CD Pipeline Success Rate**
- **Data Source**: GitLab CI/CD Analytics (as of Dec 18, 2025)
- **Stats**: 157 pipelines, 55% success, 41% failure, 4% other
- **Assumption**: Recent failures due to environment/dependency issues
- **Marked in**: `review_presentation_outline.md` - see "Technical Metrics" section

---

## 🟢 **COMPLETE - High Confidence**

### 1. **GitLab Issue Board Data**
- **Status**: COMPLETE
- **Source**: User-provided GitLab Issue Board export (Dec 18, 2025)
- **Includes**: 38 issues, sprint labels, priorities, 36 merge requests

### 2. **Commit History & Contributors**
- **Status**: COMPLETE
- **Source**: GitLab Contributor Analytics
- **Data**:
  - 167+ commits since Oct 1, 2024
  - 6 contributors (William Yang: 78, Kai Zhang: 57, others: 17)
  - Language breakdown: 41% TSX, 31% Python, 16% TS, 12% Kotlin/Swift

### 3. **Codebase Exploration**
- **Status**: COMPLETE
- **Method**: Automated exploration of frontend/backend
- **Confidence**: HIGH - based on reading actual source code

### 4. **Sprint Retrospectives**
- **Status**: COMPLETE (Sprints 1-3)
- **Source**: `sprint-retrospectives.md`
- **Note**: Sprint 4 & 5 retrospectives not yet documented

---

## 📋 **DOCUMENTATION STATUS MATRIX**

| Document | Status | Rubric % | Notes |
|----------|--------|----------|-------|
| `charter.md` | ✅ Complete | 5% | Excellent detail |
| `user_stories.md` | ✅ Complete | 10% | Comprehensive |
| `domain_model.md` | ✅ Complete | 10% | Clear diagrams |
| `use_cases.md` | ✅ Complete | 10% | Detailed flows |
| `test_plan.md` | ⚠️ Enhanced | 10% | Expanded with more test cases |
| `test_report.md` | ⚠️ Enhanced | 10% | Using Dec 13 data, needs fresh run |
| `user_manual.md` | ✅ NEW | 5% | **Created - no screenshots** |
| `demo.mp4` | ❌ Missing | 10% | **In progress** |
| `review_presentation.pdf` | ⚠️ Outline | 10% | Outline created, needs PDF generation |
| `sprint_retrospectives.md` | ⚠️ Partial | 10% | Sprints 1-3 done, 4-5 missing |
| `README.md` (root) | ✅ Same | 5% | **NOT CHANGED per user request** |
| `dev_setup.md` | ✅ Complete | (bonus) | Already excellent |

---

## 🔧 **ACTION ITEMS BEFORE SUBMISSION**

1. **Run fresh test suite** and capture output for `test_report.md`
2. **Record demo video** and save as `docs/demo.mp4`
3. **Build APK** and update installation instructions in `user_manual.md`
4. **Add screenshots** to `user_manual.md` (or extract from demo video)
5. **Create Sprint 4 & 5 retrospectives** in `sprint_retrospectives.md`
6. **Generate PDF** from `review_presentation_outline.md`
7. **Create v1.0 git tag**: `git tag v1.0 && git push origin v1.0`
8. **Verify GitLab Issue Boards** have proper labels and milestones

---

## 📌 **HOW TO USE THIS FILE**

- **For Documentation Writers**: Check this file before making claims
- **For Reviewers**: Cross-reference with this file to understand assumptions
- **For Final Submission**: Ensure all ❌ and ⚠️ items are addressed
- **Update this file**: Whenever you complete a missing item

---

**Last Reviewed**: 2025-12-18 by Claude Code