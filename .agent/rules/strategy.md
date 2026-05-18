---
trigger: always_on
---

# Release Intelligence Platform

## Business Requirements

- An MVP of an AI-powered Release Intelligence and Pull Request Governance platform as a web application
- The application should focus on release visibility across multiple branches
- The system should analyze pull requests, branches, and release propagation using mocked repository data
- The application should have a professional engineering operations dashboard feel
- The priority is operational clarity and excellent UX, not excessive features

## Core Features

### Pull Request Dashboard

- Display pull requests in a structured table view
- Each PR should include:
  - PR number
  - title
  - author
  - Jira ticket reference
  - target branch
  - merge status
  - risk level
  - missing release branches
- Support filtering by:
  - branch
  - missing Jira
  - risk level
  - release status

### Branch Propagation Matrix

- Visualize which PRs exist in which branches
- Support multiple release branches
- Detect missing cherry-picks or missing merges
- Clearly highlight missing propagation across branches
- Include support for:
  - main
  - release branches
  - hotfix branches

### Jira Compliance Validation

- Detect missing Jira ticket references
- Detect malformed Jira ticket formats
- Detect PRs not linked to release work items
- Highlight compliance violations in the dashboard

### Risk Analysis

- Detect potentially risky pull requests using simple deterministic heuristics
- Risk indicators include:
  - large PR size
  - auth/security related file changes
  - payment related modules
  - migration files
  - infrastructure/configuration changes
  - release branch direct commits
- Each PR should receive:
  - risk level
  - explanation for the score

### Release Summary View

- Display release health overview
- Include:
  - missing branch propagations
  - high-risk PRs
  - Jira compliance issues
- Present concise operational summaries suitable for engineering leads

## Technical Details

- Implemented as a modern Vite + React application
- The frontend application should be created in a subdirectory `frontend`
- Backend API should exist in subdirectory `backend`
- Use TypeScript everywhere
- Use mocked GitHub and Jira data for MVP
- No authentication required for MVP
- No persistence required initially
- Use modern component architecture
- Focus on maintainability and simplicity
- Use popular, stable libraries only

## Agentic Workflow Requirements

The project should simulate autonomous engineering analysis workflows.

### Required Agents

#### PR Analysis Agent

Responsible for:

- parsing PR metadata
- extracting changed files
- categorizing PRs

#### Branch Propagation Agent

Responsible for:

- detecting missing merges
- identifying branch propagation gaps
- analyzing release consistency

#### Jira Compliance Agent

Responsible for:

- validating Jira ticket references
- detecting missing ticket associations
- identifying malformed ticket formats

#### Risk Detection Agent

Responsible for:

- assigning risk scores
- detecting sensitive code areas
- identifying potentially dangerous changes

#### Release Summary Agent

Responsible for:

- generating operational summaries
- aggregating release health insights
- surfacing critical release blockers

## UI/UX Requirements

- Professional engineering operations dashboard aesthetic
- Minimal and clean layout
- Dense but readable data presentation
- Excellent table usability
- Responsive design
- Elegant dark mode support
- Smooth interactions
- Clear visual hierarchy
- No unnecessary animations
- No gimmicky AI/chat interfaces

## Suggested UI Sections

- Top navigation
- PR overview table
- Branch propagation matrix
- Release health summary cards
- Jira compliance panel
- Risk analysis panel

## Color Scheme

- Accent Cyan: `#1fb6ff`
- Blue Primary: `#2563eb`
- Purple Secondary: `#7c3aed`
- Dark Background: `#0f172a`
- Surface Gray: `#1e293b`
- Text Gray: `#94a3b8`
- Error Red: `#dc2626`
- Warning Yellow: `#eab308`
- Success Green: `#22c55e`

## Strategy

1. Write a detailed implementation plan with explicit success criteria for every phase
2. Scaffold frontend and backend architecture
3. Implement mocked repository and Jira data layer
4. Implement PR analysis workflows
5. Implement branch propagation analysis
6. Implement Jira compliance validation
7. Implement risk analysis engine
8. Implement release summary generation
9. Implement polished dashboard UI
10. Add rigorous unit tests
11. Add integration and end-to-end tests using Playwright
12. Validate all workflows manually
13. Only complete once the full MVP is functional, tested, and running locally

## Testing Requirements

### Unit Testing

- All analysis services must have unit tests
- Risk scoring logic must be tested
- Jira validation logic must be tested
- Branch propagation logic must be tested

### Integration Testing

- Dashboard workflows should be tested end-to-end
- Filtering functionality must be tested
- Branch matrix rendering must be tested
- Release summary generation must be tested

### End-to-End Testing

Use Playwright or equivalent for:

- page navigation
- filtering workflows
- release inspection workflows
- dashboard rendering validation

## Coding Standards

1. Use latest stable versions of libraries and frameworks
2. Use idiomatic modern TypeScript practices
3. Keep architecture simple and modular
4. NEVER over-engineer
5. Avoid unnecessary abstractions
6. Prefer clarity over cleverness
7. Keep functions small and focused
8. Avoid premature optimization
9. Use strict typing
10. Keep README concise
11. No emojis anywhere
12. Avoid unnecessary comments
13. Use consistent naming conventions
14. Prefer composition over inheritance
15. Prioritize maintainability

## Non-Goals

The MVP should NOT include:

- real GitHub integration
- real Jira integration
- authentication
- RBAC
- notifications
- deployment pipelines
- code suggestions
- AI chat assistant
- PR approval workflows
- code editing
- realtime websocket synchronization
- microservices architecture
- Kubernetes infrastructure

## Completion Criteria

The MVP is complete only when:

- All dashboard views are functional
- Branch propagation analysis works correctly
- Jira validation works correctly
- Risk analysis works correctly
- All required tests pass
- UI is polished and professional
- Application runs locally without errors
- No placeholder sections remain
- No incomplete workflows remain
- No major UI inconsistencies remain

## Phase 2: UI/UX Improvements

### Plan

1. **PR Overview Table - Missing Branches Column**
   - Change column header from "Missing branch propagation" to "Missing Branches"
   - Display actual missing branch names (e.g., "release/1.5, hotfix/1.0.1")
   - Show comma-separated list of missing branches
   - If all branches present, show "None"
   - Implementation: Calculate missing branches in frontend by comparing PR's `mergedBranches` against all branches

2. **Branch Propagation Matrix Enhancement**
   - Use branch names as column headers (not just checkmarks)
   - Show ✓ for present, "Missing" for absent, "N/A" for not applicable
   - Example:
     ```
     | PR   | main | release/1.5 | release/1.4 | hotfix |
     | ---- | ---- | ----------- | ----------- | ------ |
     | #842 | ✓    | ✓           | Missing     | N/A    |
     | #843 | ✓    | Missing     | Missing     | N/A    |
     ```

3. **Mock Data Expansion**
   - Increase mock PRs from 5 to 30+
   - Create realistic scenarios:
     - PRs merged to main with full propagation to all release branches
     - PRs with partial propagation (missing some release branches)
     - Direct hotfix commits (not in main or release branches)
     - PRs with missing Jira tickets
     - PRs with high-risk attributes (large, sensitive files, migrations)
     - Open/closed PRs in various states

4. **Visual Grouping and Clarity**
   - Group "High-risk PRs" and "Risk analysis" under a single "Risk Assessment" section
   - Group "Jira issues" and "Jira compliance" under a single "Compliance Issues" section
   - Use consistent card styling and visual hierarchy
   - Make relationship between related metrics obvious through proximity and styling

### Success Criteria

- PR table shows actual missing branch names clearly
- Branch matrix displays all branch names and uses ✓/Missing/N/A clearly
- Dashboard has 30+ test PRs showing various scenarios
- Risk and compliance issues are visually grouped and labeled
- Dashboard is responsive and readable at 1280x720 resolution
