# SmallVille Memory Interface Spec v0.1

Status: docs/spec only
Date: 2026-04-10

## Purpose

Define a SmallVille-host-facing memory interface surface that can later be implemented without binding the host runtime to any external research system or backend choice.

SmallVille is the simulation substrate in this document, not the research lab. This spec defines host-facing contracts and invariants only.

## Non-Authorisation Note

- Docs/spec only.
- No runtime code is approved by this file.
- No backend is selected by this file.
- No merge approval is granted by this file.

## Interface Inventory

### Identity Memory

Purpose:
- Hold bounded, always-loadable continuity material for an actor, role, or host-recognised subject.

Candidate contract:

```text
IdentityMemory.get_snapshot(subject_id) -> IdentitySnapshot
IdentityMemory.put_snapshot(subject_id, snapshot, provenance)
```

### Episodic Memory

Purpose:
- Hold time-bounded episodes such as sessions, incidents, decisions, and interaction traces.

Candidate contract:

```text
EpisodicMemory.append(event)
EpisodicMemory.search(query, scope, time_range, limit) -> EpisodeHit[]
```

### Temporal Fact / World-State Memory

Purpose:
- Hold temporally scoped facts and state assertions about the simulated world.

Candidate contract:

```text
TemporalFactMemory.record(fact, valid_from, valid_to, provenance)
TemporalFactMemory.resolve(query, at_time) -> FactResolution[]
```

### Doctrine / Skill Memory

Purpose:
- Hold reusable procedures, skills, policy fragments, and reviewed doctrine slices that may inform a host runtime without silently becoming authoritative control doctrine.

Candidate contract:

```text
DoctrineMemory.register(doc_id, doctrine_text, scope, provenance)
DoctrineMemory.resolve(task_context) -> DoctrineSlice[]
```

## Invariants

- Identity memory is bounded and non-episodic.
- Episodic memory is append-oriented and time-stamped.
- Temporal fact memory must preserve validity windows rather than hiding contradiction by overwrite.
- Doctrine memory must preserve review state and provenance.
- No interface contract may assume a specific storage engine or retrieval engine.
- Retrieval outputs must preserve source traceability.

## Provenance Rules

- Every write-like operation must carry provenance.
- Provenance must be sufficient to distinguish:
  - host-generated material
  - operator-supplied material
  - imported or reviewed material
- Retrieval output should include provenance summary, not just payload.
- Advisory material must remain distinguishable from authoritative host state.

## Retrieval vs Authoritative-State Distinction

Retrieval surfaces:
- identity memory
- episodic memory
- doctrine and skill memory
- temporal fact resolution when used for recall or context shaping

Authoritative-state surfaces:
- live SmallVille simulation state
- host-owned world-state mutation
- host-owned action outcomes

Rule:
- Retrieval may inform host decisions.
- Retrieval is not itself authoritative mutation.
- Temporal fact resolution may expose authoritative facts, but the memory interface is not equivalent to the live simulation state engine.

## Host Runtime Alignment

SmallVille may eventually host these interfaces as thin internal seams that serve the runtime.

This spec does not assume:
- a vector store
- a document database
- a graph database
- a specific journal format
- an external memory framework

## Unresolved Backend Section

Backend choice remains unresolved.

Open candidate classes only:
- local structured store for temporal facts
- local retrieval store for episodic search
- local document or ledger store for doctrine material
- hybrid host-local composition if later justified

Non-selection statements:
- MemPalace is not selected as a backend.
- Mnehmos RPG MCP is not selected as a backend.
- No external dependency is selected by this spec.

## Current Boundary

- SmallVille-facing docs/spec only.
- No runtime implementation.
- No package installation.
- No merge approval.
