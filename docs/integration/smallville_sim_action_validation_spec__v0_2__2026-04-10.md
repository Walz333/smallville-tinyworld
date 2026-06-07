# SmallVille Simulation Action Validation Spec v0.2

Status: docs/spec only
Date: 2026-04-10

## Purpose

Define a SmallVille-host-facing validation boundary for simulated actions so the host runtime can later separate proposal, validation, and execution without binding to an external kernel or backend choice.

## Non-Authorisation Note

- Docs/spec only.
- No runtime code is approved by this file.
- No backend is selected by this file.
- No merge approval is granted by this file.

## Host Vocabulary

- `proposed_action`: an uncommitted action intent presented to the host.
- `validation_result`: the machine-readable result of host-side checks.
- `validated_action`: a proposal that has passed validation and is eligible for execution.
- `authoritative SmallVille state`: the live host-owned simulation state that only execution may mutate.

## Proposal vs Validation vs Execution

### Proposal

- A planner, model, or host-side decision process proposes an action intent.
- Proposal is descriptive, not authoritative.
- A proposal may be incomplete, invalid, ambiguous, or impossible.

### Validation

- Validation checks the `proposed_action` against schema, preconditions, permissions, and a host-recognised pre-execution state snapshot.
- Validation returns a machine-readable `validation_result`.
- Validation never mutates authoritative SmallVille state.

### Execution

- Execution occurs only after successful validation.
- Execution applies the `validated_action` to authoritative SmallVille state.
- Execution returns an outcome record and post-state summary.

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
- Rejected or invalid actions must leave authoritative state unchanged.

## Event Logging Expectations

Each stage should be loggable as a distinct event class:
- proposal received
- validation accepted
- validation rejected
- execution started
- execution completed
- execution failed

Event expectations:
- ordering should be preserved
- stage transitions should be traceable
- logs should support later replay, review, or diagnostics
- this spec does not select the logging mechanism

## Audit Payload Expectations

Minimum audit payload expectations:
- action identifier
- actor identifier
- target or scope identifier when relevant
- pre-execution state reference
- validation timestamp
- execution timestamp when execution occurs
- decision status
- stable reason codes for invalid or rejected actions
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

## Review Queue

- What is the minimum host-level envelope required before validation begins?
- What rejection categories must be stable for audit comparison across runs?
- What is the canonical host pre-execution snapshot boundary for validation input?
- How should execution failure differ from validation failure in audit output?
- What is the minimum post-state summary needed for review without overcommitting implementation?

## Current Boundary

- Docs/spec only.
- No runtime code.
- No backend selection.
- No merge approval.
