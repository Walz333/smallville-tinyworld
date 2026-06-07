# SmallVille Memory Sim Spec Review

Status: review note
Date: 2026-04-10

## Scope

Review of:
- `docs/integration/smallville_memory_interface_spec__v0_1__2026-04-10.md`
- `docs/integration/smallville_sim_action_validation_spec__v0_1__2026-04-10.md`
- `docs/decisions/smallville_memory_sim_boundary_note__2026-04-10.md`

This lane remains docs/spec only. No runtime code is required for this review pass.

## Strengths

- Boundary discipline is clear: no runtime code, no backend selection, no merge approval.
- The host-runtime concept is present and SmallVille is explicitly treated as the simulation substrate.
- The memory spec already separates the four memory surfaces cleanly.
- The validation spec already distinguishes proposal, validation, and execution.
- Provenance and audit-readability are present in both specs.

## Ambiguities

- `subject_id`, `actor`, `role`, and `host-recognised subject` are close but not yet aligned into one stable host-facing vocabulary.
- `Temporal fact resolution` can read as both a retrieval surface and an authoritative-state surface unless the distinction is repeated more directly.
- `Write-like operation` is broad; the spec should say more explicitly which interfaces are read-oriented versus append or register oriented.
- `Current host-recognised state` in the validation spec needs tighter wording so it does not sound like an arbitrary runtime snapshot.

## Missing Questions

- What is the minimum host identity for a memory-bearing subject in SmallVille terms?
- What fields are mandatory in provenance across all interfaces?
- What is the minimum distinction between authoritative world state, remembered world state, and retrieved context?
- What is the minimum validation result shape needed before execution is even considered?
- Which rejection reasons must be stable enough for audit comparison across runs?

## Recommended Wording Improvements

- Use one stable phrase for the host-facing entity key: `subject_id`.
- State explicitly that identity, episodic, temporal-fact, and doctrine interfaces do not themselves mutate live SmallVille simulation state.
- State explicitly that only the execution boundary may produce authoritative mutation.
- Tighten provenance language from general traceability into a small required set:
  - source class
  - source identifier
  - review status when relevant
  - timestamp
- Replace broad phrases like `write-like operation` with interface-specific write boundaries.

## Host-Runtime Alignment Gaps

- The v0.1 memory spec is clear on categories but lighter on host-facing read/write semantics.
- The v0.1 validation spec is clear on stage separation but lighter on what the host must treat as the canonical pre-execution snapshot.
- The current pack would benefit from a short review queue section so unresolved questions are easier to carry forward without expanding into tickets.

## Review Outcome

- v0.1 is structurally sound.
- v0.2 should tighten vocabulary, invariants, and review questions.
- No runtime code is required for this lane.
- No backend selection is justified by this review.
