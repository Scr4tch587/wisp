# Sprint 1 Retrospective

### Intro
Sprint 1 focused on foundational setup: implementing the Flask REST API, database schema, core functions, and initial frontend tasks. The team also began integrating AI agent components and received early feedback.

### What Went Well
- Project charter and requirements were clearly defined and completed  
- Database schema and connection module successfully implemented  
- Core functions (add, update, delete, next, today, tomorrow) delivered  
- Flask REST API endpoints created and tested  
- Unit and integration tests provided good coverage  
- Setup scripts and documentation made onboarding smoother  
- Early React Native frontend work started  
- Positive feedback and approval received (A+ mark)  

### What Didn’t Go Well
- MCP integration for AI agent was delayed and stretched across multiple sprints  
- Some blocking backlog items (AI parsing, deadline normalization, retry/backoff) remained unresolved  
- Frontend/backend alignment was incomplete, leaving integration gaps  
- Sprint board organization needed improvement (feedback noted: backlog separation)  

### Key Learnings
- Importance of clear backlog separation between sprint and project backlog  
- Critical dependencies (AI agent integration) should be prioritized earlier to avoid cascading delays  
- Documentation and setup guides proved essential for team onboarding  

### Action Items
- Ensure backlog vs sprint board separation is enforced  
- Prioritize AI agent integration tasks in upcoming sprints  
- Continue improving frontend-backend coordination  
- Maintain strong testing discipline to catch integration issues early

---

# Sprint 2 Retrospective

### Intro
Sprint 2 centered on building voice WebSocket streaming support in the backend and connecting it to the frontend. The team tackled audio capture, protocol handling, event wiring, and integration testing. This sprint was heavily technical, with multiple blocking tasks.

### What Went Well
- Backend voice WebSocket pipeline implemented with streaming audio, transcript handling, and wisp creation  
- WS protocol spec defined and enforced, including auth handshake and structured JSON messages  
- Frontend WebSocket client created to handle reconnects and events  
- Audio capture hook successfully chunked PCM16 audio and streamed to backend  
- UI integration allowed real-time transcript updates and final wisp review  
- Docs and .env examples updated with connection/auth details  
- Manual integration tests executed successfully, demonstrating end-to-end flow  
- Team collaboration was strong — backend and frontend aligned well  

### What Didn’t Go Well
- Retry/backoff logic for AI calls was still fragile and required more polish  
- Auth handshake introduced complexity and occasional connection errors  
- Testing coverage was minimal; relied heavily on manual testing  
- Time pressure meant some polish and debugging tasks were rushed  
- Feedback loop noted areas for improvement in backlog organization and review process  

### Key Learnings
- Streaming audio pipelines require careful handling of chunking, buffering, and error states  
- Cross-team coordination (frontend/backend) is critical for real-time features  
- Manual testing is useful but must be backed by automated coverage  
- Documentation proved vital for troubleshooting and device setup  

### Action Items
- Strengthen retry/backoff and error handling in both backend and frontend  
- Expand automated test coverage for WebSocket flows  
- Improve auth handshake reliability and error messaging  
- Continue refining docs and troubleshooting guides for future sprints  
- Ensure feedback items are tracked and addressed in sprint planning

---

# Sprint 3 Retrospective

### Intro
Sprint 3 shifted focus toward frontend-backend integration and audio system refactoring. The team worked on linking the dashboard with backend wisps, migrating audio libraries, and ensuring smooth AI agent integration. This sprint was transitional, bridging the voice pipeline from Sprint 2 into a more polished product.

### What Went Well
- Frontend-backend links established for wisps (auth, POST/GET flows)  
- Integration of AI agent into updated frontend branch progressed, connecting voice playback and websocket flows  
- Expo migration began: moving from `expo-av` to `expo-audio` to align with SDK 54  
- Gapless playback and voice capture improvements ensured smoother audio experience  
- Critical tasks (blocking severity) were actively addressed, showing strong prioritization  
- Team collaboration across frontend and backend continued to improve  

### What Didn’t Go Well
- Migration to expo-audio introduced complexity and required significant refactoring  
- Integration tasks overlapped with Sprint 2 work, causing some dependency delays  
- Testing coverage remained limited, with manual verification dominating  
- Documentation updates lagged behind code changes, leaving some onboarding gaps  
- Time constraints meant polish and error handling were deferred  

### Key Learnings
- Library migrations (expo-av → expo-audio) should be planned early to avoid mid-project disruption  
- Integration tasks need clearer boundaries to prevent overlap across sprints  
- Testing discipline must expand to cover new audio and integration flows  
- Frontend-backend alignment is critical for user-facing stability  

### Action Items
- Complete expo-audio migration and remove deprecated dependencies  
- Strengthen automated test coverage for audio capture, playback, and integration  
- Update documentation to reflect new audio APIs and integration steps  
- Improve sprint planning to reduce overlap and dependency bottlenecks  
- Continue refining frontend-backend flows for wisps and AI agent integration

---

# Sprint 4 Retrospective

### Intro
Sprint 4 focused on polishing the voice agent experience, improving deployment infrastructure, and adding mobile features. The team tackled background noise issues, CI/CD stability, and widget integration, while also receiving positive feedback on board organization.

### What Went Well
- Android home screen widget integration (#64) provided new user entry points  
- Voice output fix (#65) improved usability by routing audio through the speaker instead of the earpiece  
- GitLab CI script modification (#66) addressed EC2 space issues, stabilizing deployments  
- Open Mic background noise investigation (#67) produced concrete strategies for VAD tuning, client-side noise gating, and echo prevention  
- Sprint feedback (#69) praised board organization and progress  

### What Didn’t Go Well
- Background noise and interruption issues (#67) proved complex, requiring multiple layers of fixes  
- CI/CD space issues (#66) highlighted infrastructure fragility  
- Voice routing (#65) was a subtle but critical bug that impacted user experience until fixed  
- Widget integration (#64) required additional polish to connect fully with backend flows  

### Key Learnings
- Real-time voice features demand careful tuning of both backend and frontend pipelines  
- Infrastructure stability (CI/CD, EC2) is as important as feature delivery  
- Small UX bugs (like audio routing) can have outsized impact on usability  
- Positive sprint feedback shows the value of clear boards and backlog management  

### Action Items
- Finalize and test Open Mic improvements for robustness against noise  
- Continue refining CI/CD scripts to prevent resource bottlenecks  
- Ensure widget integration is fully connected to backend workflows  
- Expand automated testing to cover voice routing and widget flows  

---

# Sprint 5 Retrospective

### Intro
Sprint 5 marked the final sprint of the project. The team concentrated on rounding out core functionality, stabilizing infrastructure, and polishing the user experience. This sprint represented both a culmination of earlier work and a push to meet final requirements.

### What Went Well
- Wisp Deletion (#58) implemented, completing the CRUD cycle for wisps  
- Automated test suite revamp (#63) progressed toward the ≥70% coverage requirement with proper mocking and CI integration  
- Frontend API configuration refactored (#68) to support EC2 deployment securely with environment variables  
- Widget connectivity (#70) extended home screen functionality, enabling wisps to be created directly from the widget  
- Dashboard improvements (#71) added transcript visibility and real-time wisp creation feedback, enhancing usability  
- Multiple interpretation implementation (#72) advanced AI parsing robustness  
- The sprint delivered several high-priority and business-critical features, ensuring readiness for final review  

### What Didn’t Go Well
- Test suite required significant rework due to outdated and commented-out tests (#63)  
- EC2 deployment changes (#68) introduced environment setup complexity and slowed onboarding  
- Widget integration (#70) needed additional polish to ensure seamless backend connectivity  
- Dashboard improvements (#71) demanded careful UI/UX alignment, stretching timelines  
- Multiple interpretation (#72) was ambitious and required more time than available  

### Key Learnings
- Continuous maintenance of automated testing is essential to avoid large refactors late in the project  
- Deployment readiness (EC2, environment variables) is critical for production stability and should be planned earlier  
- User-facing features like widgets and dashboards require strong UX consideration and iterative refinement  
- AI parsing enhancements add complexity but significantly improve system reliability  

### Action Items
- Finalize and stabilize automated test suite with ≥70% coverage for long-term maintainability  
- Document EC2 deployment steps and environment variable setup clearly for future teams  
- Polish widget integration and ensure backend connectivity is reliable  
- Refine dashboard transcript and wisp creation flows for usability and clarity  
- Continue developing multiple interpretation parsing with clear acceptance criteria  
