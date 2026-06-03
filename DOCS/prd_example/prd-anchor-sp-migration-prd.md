# PRD: Legacy System Discrepancy Analysis & Migration

## Objective
Systematically audit the new `anchor-backend` services against the 279 legacy stored procedures to identify missing business logic, `JOIN`s, field formatting (like addresses), and `WHERE` clauses. 

**STRICT ANALYSIS ONLY RULE**: Under no circumstances should backend service files (e.g., `src/services/*.ts`) be modified during these milestones. This project is strictly for analysis and discrepancy reporting. All findings and proposed fixes must be documented in the markdown reports.

**Reference Material**:
- Routine usage scanning report: `anchor-backend/stored_procedures/SP_usage_on_old_code/ROUTINE_USAGE_REPORT.md` (Use this to identify which legacy routines are actually used in the old code).

## The Strict Process (For every milestone)
For each service chunk, I will follow these exact steps:

1.  **Read Service**: Analyze the specific `src/services/{CHUNK}.service.ts` file in `anchor-backend`.
2.  **Identify Legacy Logic**: Find and read the corresponding `.md` stored procedures in `anchor-backend/stored_procedures/`.
3.  **Analyze Discrepancies**: Compare the raw SQL in the new backend against the legacy stored procedure.
4.  **Create Test Script**: (MANDATORY) Create a test file in `anchor-backend/stored_procedures/scripts/{CHUNK}_SERVICE.ts` to execute and verify that our newly mapped queries output exactly what is expected. This script must be verified before the milestone is marked as complete.
5.  **Create Report**: Create a detailed markdown report at `anchor-backend/stored_procedures/results/{CHUNK}_SERVICE.md` explaining exactly what was missing and providing the **proposed** SQL/code changes.
6.  **Create Explanation Document**: Create a client-facing explanation document at `anchor-backend/stored_procedures/DOCS/{FILENAME}.md` explaining the "why" behind the logic/data discrepancies (e.g., legacy Sage system integrations).
7.  **Review with Human**: Present the findings and the successful test results to the user for review and approval.
8.  **Complete & Move On**: Once the analysis is approved, mark the milestone as complete `[x]` and proceed to the next chunk. **(NO code will be changed in the actual services).**

## Milestones

- [x] **Milestone 1**: `job` & `supplier` services (Priority: Job Addresses & PO Suppliers)
- [x] **Milestone 2**: `purchaseOrder` service
- [x] **Milestone 3**: `customer` service
- [x] **Milestone 4**: `admin` service
- [x] **Milestone 5**: `asset` service
- [x] **Milestone 6**: `attachment` service
- [x] **Milestone 7**: `audit` service
- [x] **Milestone 8**: `auth` service
- [x] **Milestone 9**: `discrepancy` service
- [x] **Milestone 10**: `email` service
- [x] **Milestone 11**: `invoice` service
- [x] **Milestone 12**: `manufacturer` service
- [x] **Milestone 13**: `powRiskAssessment` service
- [x] **Milestone 14**: `provider` service
- [x] **Milestone 15**: `reference` service
- [x] **Milestone 16**: `report` service
- [x] **Milestone 17**: `request` service
- [x] **Milestone 18**: `riskAssessment` service
- [x] **Milestone 19**: `schedule` service
- [x] **Milestone 20**: `serviceLetter` service
- [x] **Milestone 21**: `stock` service
- [x] **Milestone 22**: `stockItem` service
- [x] **Milestone 23**: `storage` service
- [x] **Milestone 24**: `sync` service
- [x] **Milestone 25**: `timesheet` service
- [x] **Milestone 26**: `tracking` service
- [x] **Milestone 27**: `user` service
- [x] **Milestone 28**: `worksheet` service
- [x] **Milestone 29**: Final Review & Architecture Verification

## Success Criteria
- [x] All 29 milestones are marked as complete.
- [ ] No discrepancies found between `anchor-backend` outputs and legacy stored procedure results.
- [x] Every service has a corresponding test script in `stored_procedures/scripts/`.
- [x] Every service has a discrepancy report in `stored_procedures/results/`.
