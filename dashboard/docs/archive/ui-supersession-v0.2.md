# UI Supersession Register

## Scope

This note records the UI cutover from the legacy SmallVille dashboard surface to the UEIA v0.2 local control console.

## Retired Surfaces

- `app/page.tsx` interview-led root
- `app/world/*` world console, routing, and persona management
- `app/locations/*` location editing and visit views
- `app/analytics/*` prompt analytics
- `app/interview_button.tsx`
- `app/table.tsx`
- `app/modal.tsx`
- `app/status-card.tsx`
- `app/simulation-controls.tsx`
- `lib/smallville.ts`

## Supersession Rationale

- The old route tree centered on agent interviews, persona import, simulation administration, and generic dashboard framing.
- UEIA v0.2 requires control-folder terminology and local governance surfaces instead: control state, projects, packets, services, evidence, session state, archive, and loader posture.
- The replacement scaffold uses local seed data and readable schemas so later JSON or YAML-backed storage can be introduced without carrying forward legacy simulation language.

## Preserved Posture

- Local-first
- Markdown-first
- Auditable
- Human-readable
