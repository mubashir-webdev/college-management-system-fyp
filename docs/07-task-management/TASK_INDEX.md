# Task Index

**ID:** DOC-TASK-INDEX-001<br>
**Version:** 1.0<br>
**Status:** Active<br>
**Last reviewed:** 2026-11-30

| Task ID | Title | Status | Priority | Requirement / spec | Dependencies |
|---|---|---|---|---|---|
| [TASK-001](backlog/TASK-001-approve-backend-baseline.md) | Approve backend requirements and authorization policy baseline | BLOCKED | P0 | FR-AUTH-001, FR-IAM-001, FR-STU-001, FR-TEA-001, FR-SUB-001; SPEC-AUTH-001, SPEC-IAM-001, SPEC-STU-001, SPEC-TEA-001, SPEC-SUB-001 | Owner decisions in [open questions](../12-project-reports/OPEN_QUESTIONS.md) |
| TASK-002 | Reconcile owner decisions and approved authorization baseline | APPROVED | P0 | Owner decisions and revised authorization baseline | Existing specifications require implementation-ready updates |
| TASK-003 | Finalize authentication and authorization specifications | APPROVED / COMPLETE — SPECIFICATIONS ONLY | P0 | SPEC-AUTH-001, SPEC-IAM-001 | Owner approved the specifications; implementation tasks remain separate |
| [TASK-006](backlog/TASK-006-finalize-implementation-blocking-decisions.md) | Finalize implementation-blocking decisions | READY FOR OWNER REVIEW — OWNER ANSWERS RECORDED | P0 | FR-AUTH-001/002, FR-IAM-001, FR-ACA-001, FR-OPS-001; SPEC-AUTH-001, SPEC-IAM-001 | TASK-002/TASK-003 approved decisions; documentation approval and module task approvals remain separate; no implementation authorized |
| [TASK-002](backlog/TASK-002-security-remediation-and-backend-defect-fixes.md) | Security remediation and backend defect fixes | IN_PROGRESS — implementation complete; integration binary download and Git tooling blocked locally | P0 | FR-AUTH-001, FR-IAM-001, FR-STU-001, FR-TEA-001, FR-SUB-001; SPEC-AUTH-001, SPEC-IAM-001, SPEC-STU-001, SPEC-TEA-001, SPEC-SUB-001 | Owner-approved Prompt 1 scope |

Only documented, scoped tasks are indexed. Add one task file per task using [TASK_TEMPLATE.md](TASK_TEMPLATE.md), and keep its status synchronized here and in the traceability matrix. No feature development task is currently unblocked.
