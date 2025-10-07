# Project Charter — To-Do Web Application

## 1. Project Title
**To-Do Web Application**

## 2. Project Purpose
The purpose of this project is to develop a web-accessible To-Do application that allows users to create, update, and manage personal task lists. The application will initially run as a local web server using the Flask framework, with all task data stored in a relational database. The long-term goal is to evolve the project into a fully accessible web-based application with multi-user support.

## 3. Project Objectives
- Develop a **functional local web-based To-Do App** using Python and Flask.  
- Implement core task management features:  
  - `add()` — Add a new task  
  - `update()` — Modify an existing task  
  - `delete()` — Remove a task  
  - `next()` — Retrieve the next scheduled task  
  - `today()` — Retrieve tasks scheduled for today  
  - `tomorrow()` — Retrieve tasks scheduled for tomorrow  
- Ensure that **all database operations** reflect real-time changes in the task table.  
- Introduce a **`userid` field** in the database to support multiple users in future web versions.  
- Establish a **collaborative Git workflow** with branching, code reviews, and testing responsibilities.  
- Create a **comprehensive test plan** and associated test cases to ensure application reliability and functionality.

## 4. Project Scope
**In Scope:**
- Development of a local Flask-based To-Do web application.
- Database integration for task persistence.
- Implementation of CRUD and retrieval functions.
- Local web access for a single user.
- Structured version control using Git with branches, merge requests, and approvals.
- Documentation including project charter, requirements, and test plan.

**Out of Scope:**
- Remote web hosting or deployment.
- Authentication or advanced user management.
- Mobile interface development.
- UI/UX design beyond basic web functionality.

## 5. Deliverables
1. **Documentation**
   - `charter.md` (this document)
   - `requirements.md` — detailing function specifications.
   - `test_plan.md` — outlining test coverage, test cases, and quality assurance procedures.
2. **Application Code**
   - Flask-based To-Do web app under `To-Do-App/`.
   - Functional implementations of all required functions.
3. **Version Control and Collaboration**
   - Issues and branches created for each feature.
   - Individual subbranches for function implementation, testing, and review.
   - Merge requests with peer review and approval process.

## 6. Roles and Responsibilities
| Role | Responsibilities |
|------|------------------|
| **Developer** | Implements assigned functions (`add`, `update`, `delete`, etc.) in their subbranch. |
| **Tester** | Designs and runs test cases for the corresponding function. Reports issues and ensures all features meet requirements. |
| **Reviewer** | Reviews merge requests for code quality, functionality, and adherence to requirements. Approves or rejects merges as needed. |
| **Project Lead (d3feng)** | Final approval of the To-Do-App merge request once all components are integrated and verified. |

## 7. Tools and Technologies
- **Programming Language:** Python  
- **Framework:** Flask  
- **Database:** MySQL or MariaDB (via `pymysql`)  
- **Version Control:** Git (GitLab or GitHub)  
- **Testing:** Python `unittest` or `pytest`  
- **Documentation:** Markdown (`.md` files)

## 8. Risks and Mitigation
| Risk | Impact | Mitigation Strategy |
|------|---------|--------------------|
| Database connection errors | High | Test database credentials and queries early. Use error handling. |
| Merge conflicts between branches | Medium | Enforce small, frequent merges and consistent naming conventions. |
| Incomplete or failing tests | High | Require all test cases to pass before merge approval. |
| Inconsistent code style | Low | Adopt a shared style guide (PEP 8). |

## 9. Approval
This project charter serves as the guiding document for the To-Do Web Application. All team members agree to follow the outlined structure, responsibilities, and deliverables.