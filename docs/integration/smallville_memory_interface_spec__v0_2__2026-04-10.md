# SmallVille Memory Interface Spec v0.2

Status: docs/spec only
Date: 2026-04-10

## Purpose

Define a SmallVille-host-facing memory interface surface that can later be implemented without binding the host runtime to an external research system, external dependency, or backend choice.

SmallVille is the simulation substrate in this document. This spec defines host-facing interface contracts, invariants, and review questions only.

## Non-Authorisation Note

- Docs/spec only.
- No runtime code is approved by this file.
- No backend is selected by this file.
- No merge approval is granted by this file.

## Host Vocabulary

- `subject_id`: the stable host-facing identifier for a memory-bearing subject.
- `provenance`: the traceability payload attached to writes and returned in retrieval results.
- `authoritative SmallVille state`: the live host-owned simulation state.
- `retrieval result`: context returned by a memory interface, not a committed world mutation.

## Interface Inventory

### Identity Memory

Purpose:
- Hold bounded, always-loadable continuity material for a `subject_id`.

Candidate contract:

```text
IdentityMemory.get_snapshot(subject_id) -> IdentitySnapshot
IdentityMemory.put_snapshot(subject_id, snapshot, provenance)
```

Read/write notes:
- `get_snapshot` is a retrieval operation.
- `put_snapshot` records bounded continuity material but does not mutate live simulation state.

### Episodic Memory

Purpose:
- Hold time-bounded episodes such as incidents, sessions, decisions, and interaction traces.

Candidate contract:

```text
EpisodicMemory.append(event)
EpisodicMemory.search(query, scope, time_range, limit) -> EpisodeHit[]
```

Read/write notes:
- `append` records an episode.
- `search` retrieves prior episodes for context.
- Neither operation is equivalent to authoritative world-state mutation.

### Temporal Fact / World-State Memory

Purpose:
- Hold temporally scoped facts and remembered state assertions about the simulated world.

Candidate contract:

```text
TemporalFactMemory.record(fact, valid_from, valid_to, provenance)
TemporalFactMemory.resolve(query, at_time) -> FactResolution[]
```

Read/write notes:
- `record` writes a fact representation with validity bounds.
- `resolve` retrieves fact interpretations for a requested time.
- This interface may reference authoritative facts but is not itself the live simulation state engine.

### Doctrine / Skill Memory

Purpose:
- Hold reusable procedures, skills, policy fragments, and reviewed doctrine slices that may inform host behaviour without silently becoming authoritative doctrine.

Candidate contract:

```text
DoctrineMemory.register(doc_id, doctrine_text, scope, provenance)
DoctrineMemory.resolve(task_context) -> DoctrineSlice[]
```

Read/write notes:
- `register` records doctrine material with review context.
- `resolve` returns reviewed slices for task-context use.
- Resolution is advisory unless another reviewed authority layer says otherwise.

## Invariants

- Identity memory is bounded and non-episodic.
- Episodic memory is append-oriented and time-stamped.
- Temporal fact memory must preserve validity windows rather than hiding contradiction by overwrite.
- Doctrine memory must preserve review state and provenance.
- No memory interface contract may assume a specific storage engine or retrieval engine.
- Retrieval outputs must preserve source traceability.
- None of these memory interfaces directly mutates authoritative SmallVille simulation state.

## Provenance Rules

Minimum provenance expectations for memory writes:
- source class
- source identifier
- timestamp
- review status when relevant

Retrieval expectations:
- retrieval results should carry provenance summary
- doctrine retrieval must preserve review status
- remembered material must remain distinguishable from authoritative host state

## Retrieval vs Authoritative-State Distinction

Retrieval-oriented surfaces:
- `IdentityMemory.get_snapshot`
- `EpisodicMemory.search`
- `TemporalFactMemory.resolve`
- `DoctrineMemory.resolve`

Memory write surfaces:
- `IdentityMemory.put_snapshot`
- `EpisodicMemory.append`
- `TemporalFactMemory.record`
- `DoctrineMemory.register`

Authoritative-state surfaces:
- live SmallVille simulation state
- host-owned world-state mutation
- host-owned action outcomes

Rule:
- Retrieval may inform host decisions.
- Memory writes may preserve context.
- Neither retrieval nor memory recording is equivalent to authoritative simulation mutation.

## Host Runtime Alignment

SmallVille may eventually host these interfaces as thin internal seams serving the runtime.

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

## Review Queue

- What is the minimum host-level shape for `subject_id`?
- What is the minimum required provenance payload across all four memory interfaces?
- What host rule should distinguish remembered world-state from live authoritative world-state?
- Should doctrine resolution and identity retrieval remain separate surfaces in the host runtime?
- What minimum result shape should `FactResolution` expose for audit readability?

## Current Boundary

- SmallVille-facing docs/spec only.
- No runtime implementation.
- No package installation.
- No backend selection.
- No merge approval.
