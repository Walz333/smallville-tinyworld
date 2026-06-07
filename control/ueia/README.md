# UEIA Control Registry

This folder holds the local control records consumed by the Northbridge / UEIA dashboard.

## Files

- `control_state.json`
- `project_index.json`
- `packets.json`
- `service_activation.json`
- `evidence_register.json`
- `session_state_log.json`
- `archive_supersession_register.json`
- `loader_behaviour.json`
- `loader.settings.local.json`
- `launch_status.json`

## Rules

- Keep records local-first and human-readable.
- Preserve a clear audit trail when values change.
- Prefer explicit control terminology over legacy dashboard language.
- Do not store user uploads, source evidence, or protected archives here.
- Treat `launch_status.json` as generated control output from `scripts/generate-ueia-launch-status.mjs`, not as a hand-maintained status note.
- Keep `loader.settings.local.json` authoritative for local operator endpoint settings such as the dashboard dev URL.
