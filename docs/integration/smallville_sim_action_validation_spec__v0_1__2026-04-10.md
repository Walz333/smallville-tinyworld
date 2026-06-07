# SmallVille Simulation Action Validation Spec v0.1

Status: docs/spec only
Date: 2026-04-10

## Purpose

Define a SmallVille-host-facing validation boundary for simulated actions so the host runtime can later separate proposal, validation, and execution without binding to an external kernel.

## Non-Authorisation Note

- Docs/spec only.
- No runtime code is approved by this file.
- No backend is selected by this file.
- No merge approval is granted by this file.

## Proposal vs Validation vs Execution

### Proposal

- A planner, model, or host-side decision process proposes an action intent.
- Proposal is descriptive, not authoritative.
- A proposal may be incomplete, invalid, or impossible.

### Validation

- Validation checks the proposed action against schema, preconditions, permissions, and current host-recognised state.
- Validation produces a machine-readable result.
- Validation does not mutate authoritative SmallVille state.

### Execution

- Execution occurs only after successful validation.
- Execution applies the action to authoritative host state and emits the resulting outcome record.

Candidate contract:

```text
ActionValidator.validate(proposed_action, current_state) -> ValidationResult
ActionExecutor.execute(validated_action, authoritative_state_store) -> ExecutionResult
```

## Authoritative Mutation Rule

- Only the execution boundary may mutate authoritative SmallVille state.
- Proposal is never mutation.
- Validation is never mutation.
- Retrieval context is never mutation.
- Rejected actions must leave authoritative state unchanged.

## Event Logging Expectations

- Each stage should be loggable as a distinct event class:
  - proposal received
  - validation accepted or rejected
  - execution started
  - execution completed or failed
- Event records should preserve ordering and traceability.
- Event logging should support later replay, review, or diagnostics, but this spec does not choose the mechanism.

## Audit Payload Expectations

Minimum audit payload expectations:
- action identifier
- actor identifier
- target or scope identifier when relevant
- validation timestamp
- execution timestamp when execution occurs
- decision status
- reason codes for invalid or rejected actions
- authoritative post-state summary when execution succeeds
- provenance pointer for any supporting context used in evaluation

## Invalid Action Handling

- Invalid actions must return a machine-readable rejection.
- Rejection should include:
  - failure category
  - reason code
  - human-readable explanation
  - whether retry with revised inputs is possible
- Invalid actions must not partially mutate authoritative state.
- Ambiguous actions should fail closed unless a later reviewed rule says otherwise.

## Host Runtime Alignment

SmallVille is treated here as the authoritative simulation substrate.

This spec allows:
- host-side planners
- host-side validators
- host-side execution services

This spec does not allow:
- external research kernels becoming implicit host authority
- proposal outputs being treated as committed state
- backend assumptions being smuggled in through the validation surface

## Unresolved Implementation Questions

- What minimum action envelope should be required before validation begins?
- What failure taxonomy is most useful for invalid action handling?
- How should partial execution failures be represented if later needed?
- What event granularity is sufficient for replay and audit?
- Which host state snapshot is the canonical validation input boundary?

## Current Boundary

- Docs/spec only.
- No runtime code.
- No backend selection.
- No merge approval.
