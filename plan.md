# ODYSSEY 9 — implementation plan

## Scope and truth labels
Build a small, playable browser milestone before expanding the campaign. The repository is the source of truth. `lore.md` records supplied canon and separates interpretations, conflicts, and adaptation content. Scenes not sourced from the lore are labeled original adaptation. Do not claim delivery or playtest completion until the deployed production site has been opened and tested.

## Ship map (connected, navigable plan)
Initial loop: Crew Quarters ⇄ Main Corridor ⇄ Bridge / Communications; corridor ⇄ Engineering ⇄ Maintenance; corridor ⇄ Medical; corridor ⇄ Science ⇄ Observation Deck (Jupiter window); corridor ⇄ Airlock / Storage. Signage, bulkhead shapes, floor bands, and room-specific props make navigation readable. First milestone builds a connected corridor, quarters, bridge, and observation window; other nodes are planned extensions, not claimed as implemented. Later chapters reuse rooms with changed lighting, damaged equipment, blocked routes, and emergency-red states.

## Static architecture
- `index.html`: accessible canvas host, Phaser 3 CDN, module entry; no bundler or local build step.
- `src/main.js`: Phaser configuration and SceneManager setup.
- `src/scenes/BootScene.js`, `MenuScene.js`, `ShipScene.js`: asset generation, menu, playable ship slice.
- `src/systems/`: PlayerController, CameraController, AnimationController, CollisionSystem, InteractionSystem, DialogueSystem, CharacterSystem, MissionSystem, KeissAI, InventorySystem, AudioManager, SaveSystem, SceneManager, UIManager.
- `src/world/`: connected room and interaction definitions; deterministic geometry and pixel-texture generators.
- `src/style.css`: restrained shell and pixel-art presentation.

Keep systems small and scene-independent where practical. Phaser Graphics-generated textures use one consistent pixel-inspired palette, etched panel details, layered parallax, and silhouette-led lighting. No external art is used, so no unverified third-party asset licenses are implied. WebAudio synthesizes ambience/effects after a user gesture; no voice recordings are claimed. Movement uses acceleration/deceleration, grounded collision, crouch/run, and readable interact prompts; avoid adding a jump unless level geometry gives it a purpose.

## Milestones
1. Research/reference: lore, names, roles, timing, and conflicts in `lore.md`.
2. Foundation: static Phaser canvas, responsive scale, scene transitions, collision, camera, keyboard input, generated art.
3. First playable slice: Mateo, connected spaces, functional doors, Baker interaction/dialogue, one objective and completion state, observation window with moving layered Jupiter, subtle ambience, minimal HUD and menu.
4. Systems: localStorage checkpoint, objectives, inventory/documents, settings/subtitles/text speed; verify continuation after refresh.
5. Campaign expansion: introduce remaining crew and Keis cautiously; establish encounters without asserting unverified biology or false transmissions as canon. Reconstruct 07:30:00–07:30:39 faithfully from the supplied outline; preserve Mateo’s unresolved fate.
6. Polish and deploy: test in production; document every simplified or unimplemented feature honestly.

## Acceptance test checklist
On the production URL: menu/title; New Game; Mateo moves and camera follows; enter/exit a room using a door; talk to Case D. Baker and read named dialogue; complete the stated objective; see animated/parallax Jupiter through observation glass; save, refresh, Continue restores saved progress; inspect console for critical errors; confirm Vercel Ready + Production and Home-card destination. Record each pass/fail separately with evidence. Do not represent an untested item as complete.

## Known milestone boundary
A focused playable first slice is a foundation, not the full campaign. Full five-chapter content, all five crew behavior arcs, a validated Keis navigation AI, complete inventory/puzzle set, settings breadth, and exhaustive compatibility tests require later implementation and testing. Any omitted feature must be disclosed in the handoff.
