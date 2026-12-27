# Per-component recipes

Researched 27 December 2026. Nothing was downloaded to run or tested.

How to read the marks:

- A link means the page was opened through a fetch tool. The tool returns a summary made by a small model, so check exact wording before quoting it.
- **[snippet]** means only search result text was seen.
- **[GK]** means general knowledge, not checked.
- **[proposed]** means a check or threshold I suggest. No source sets it.

## What this means for our workflow

1. **One loop fits all twelve types. The test step splits in two.** Behaviour components get a scripted pass/fail. Art, 3D, animation, sound and feel get a file check by script, then a person's eyes or ears.
2. **A game that runs is often still wrong.** One benchmark found models do much worse on rules, mechanics and end conditions than on game elements ([Spec2Game abstract](https://arxiv.org/abs/2610.04253)). The test must play the game.
3. **Playing finds what code reading misses.** Named misses are dead controls, sprites that fail to render, win conditions that never fire and still enemies ([Play2Code](https://arxiv.org/html/2605.28258v2)).
4. **Build a test hook first.** [proposed] The game exposes its state, a seed, a fixed `step(n)` and an event log. Playwright's clock also fakes `requestAnimationFrame` and `performance`, so a script can advance time exactly ([Playwright clock](https://playwright.dev/python/docs/clock)).
5. **Fix the time step before any movement or physics.** Use an accumulator with a capped frame time ([Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/)). One graded failure was simulation that depended on rendering ([OCTAVE](https://arxiv.org/html/2611.17681)).
6. **Layout needs its own check.** Overlap or misalignment was the most common failure in one study, flagged in 15.2% of model-game runs ([GameXpert-Bench](https://arxiv.org/html/2608.21833)).
7. **AI behaviour and game feel are weak spots.** They had among the lowest pass rates in one HTML5 benchmark: 27.0% and 28.1% ([OCTAVE](https://arxiv.org/html/2611.17681)). Give them more explicit acceptance lines.
8. **Default to code-drawn assets.** They are free and can be built in parallel. Local generators are optional, and several do not fit 8 GB.
9. **Check licences per tool.** Hunyuan3D excludes the EU, UK and South Korea ([licence](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE)). AudioCraft weights are non-commercial ([repo](https://github.com/facebookresearch/audiocraft)).

## 1. Player movement and controls

- **Look up:** Coyote time (jump just after leaving a ledge), jump buffering (early press still jumps), lighter gravity at the jump peak, corner correction ([Thorson](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html)). Celeste's values, in its own units: run 90, acceleration 1000, gravity 900, max fall 160, jump speed 105, variable jump 0.2 s, coyote 0.1 s ([Player.cs](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs)). Use `event.code` for keys, so other keyboard layouts work ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code)). Gamepads must be polled each frame ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API)).
- **Common faults [GK]:** speed tied to frame rate; faster diagonals; double jumps from key repeat; stuck keys after focus loss; no gamepad dead zone.
- **Script check [proposed]:** hold right for 1 s at 30, 60 and 144 Hz; distances match within 2%. Jump apex and air time match the plan. Jump 0.08 s after leaving a ledge succeeds; 0.15 s fails. **Hands:** whether it feels responsive.
- **Assets:** none.
- **Interface:** needs the time step, input map and collision query. Gives position, velocity and state.

## 2. Physics: projectiles, collisions, vehicles

- **Look up:** fixed step and interpolation ([Gaffer](https://gafferongames.com/post/fix_your_timestep/)). Box, circle and separating-axis tests ([MDN](https://developer.mozilla.org/en-US/docs/Web/Games/Techniques/2D_collision_detection)). Fast bodies pass through thin ones (tunnelling). Fixes are continuous collision detection (CCD), thicker colliders or a higher tick rate ([Godot](https://docs.godotengine.org/en/4.8/tutorials/physics/troubleshooting_physics_issues.html)). Rapier CCD is per body, and two CCD bodies can still tunnel ([Rapier](https://rapier.rs/docs/user_guides/javascript/rigid_body_ccd)). Unity vehicle defaults: spring 35000, damper 4500, suspension 0.3 ([WheelCollider](https://docs.unity.com/en-us/engine/6000.0/manual/physics-section/physics-overview/collision-section/collider-shapes/wheel-colliders/class-wheel-collider)).
- **Common faults:** tunnelling; scaled collision shapes, which Godot does not support ([Godot](https://docs.godotengine.org/en/4.8/tutorials/physics/troubleshooting_physics_issues.html)); [GK] one hit counted on several frames; moving while removing from a list.
- **Script check [proposed]:** fire at maximum speed at the thinnest wall 100 times; zero pass through. One hit gives one damage event. Same seed and inputs give the same end state on one machine. Rest a stack or car for 10 s; no drift or NaN. **Hands:** vehicle handling and weight.
- **Assets:** none.
- **Interface:** needs the time step and units. Gives collision events and queries.

## 3. Enemies and AI

- **Look up:** breadth-first search for equal costs, Dijkstra for varied costs, A* for one goal, flow fields for many units sharing a goal; the A* estimate must not overstate distance ([Red Blob](https://www.redblobgames.com/pathfinding/a-star/introduction.html)). Use a state machine, not many true/false flags ([State pattern](https://gameprogrammingpatterns.com/state.html)).
- **Common faults:** enemies stand still instead of patrolling ([Play2Code](https://arxiv.org/html/2605.28258v2)); [GK] stuck on corners, jitter at the target, paths recomputed every frame, spawning on the player.
- **Script check [proposed]:** run 60 simulated seconds with a scripted player. Every state is entered. No enemy moves under one tile in 3 s while chasing. A path exists from each spawn. Frame time stays in budget at maximum count. **Play:** fairness, readable warnings, difficulty.
- **Assets:** none.
- **Interface:** needs the level grid or navigation mesh, collision queries and player position. Gives attack and death events.

## 4. Rules, scoring, win/lose, retry

- **Look up:** one state value for title, playing, paused, won and lost ([State pattern](https://gameprogrammingpatterns.com/state.html)).
- **Common faults:** win never triggers ([Play2Code](https://arxiv.org/html/2605.28258v2)); two outcomes resolve in the wrong order ([OCTAVE](https://arxiv.org/html/2611.17681)); [GK] retry keeps old timers, listeners, enemies or score, or doubles the game loop.
- **Script check [proposed]:** drive to win and to loss with real key presses. Score changes by the stated amount. After retry, state equals a fresh load. Retry five times; speed and object count stay the same. Test win and death on the same tick. **Play:** whether the goal is clear.
- **Assets:** none.
- **Interface:** needs events from other parts. Gives game state. Agree event names first.

## 5. Levels and procedural content

- **Look up:** seeded noise, layered octaves and a power curve for terrain ([Red Blob](https://www.redblobgames.com/maps/terrain-from-noise/)). Wave Function Collapse (fills a grid from neighbour rules) can hit a dead end, and the basic form does not recover ([explainer](https://www.boristhebrave.com/2020/04/13/wave-function-collapse-explained/)).
- **Common faults [GK]:** unreachable goal, jumps longer than the player can make, unseeded randomness, objects inside walls.
- **Script check [proposed]:** generate 1,000 seeds. Each has a path from start to goal that respects measured jump limits, no overlaps and no crash. Same seed, same level. **Play:** pacing and interest.
- **Assets:** plain text grids cost nothing. [Tiled](https://github.com/mapeditor/tiled) is a free editor, multi-licensed (GPL-2.0, Apache-2.0, BSD).
- **Interface:** needs jump and speed limits from movement, and the tile format. Gives geometry, spawns and navigation data.

## 6. Camera

- **Look up:** camera window (dead zone), smoothing toward the target, extra view ahead, snapping on landing, hard edges at level bounds ([Scroll Back](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers)). In Godot 3D, SpringArm3D pulls the camera in when a wall blocks it ([docs](https://docs.godotengine.org/en/stable/classes/class_springarm3d.html)).
- **Common faults [GK]:** smoothing that varies with frame rate, jitter from updating before the player, seeing past level edges, clipping into walls, no window resize handling.
- **Script check [proposed]:** over a scripted route the player stays in a central safe box; view never leaves level bounds; same path at 30 and 144 Hz; in 3D, a ray from camera to player is clear. **Eyes:** motion sickness, comfort.
- **Assets:** none.
- **Interface:** needs player position and level bounds. Gives the view transform and takes shake offsets.

## 7. 2D art and sprites

- **Look up:** first write a style sheet: pixel size, palette, outline, sprite sizes, anchor points [proposed].
- **Common faults [GK]:** mixed styles and pixel scales, no real transparency, misaligned frames, blurry pixel art, missing files.
- **Script check [proposed]:** every listed file loads; size and alpha match the list; colours are in the palette; hitbox matches the opaque area within tolerance. **Eyes:** style, readability, whether it looks like the thing.
- **Assets:**
  - Code: canvas, SVG.
  - [Kenney](https://kenney.nl/support): CC0, no credit needed [snippet; the site refused the fetch].
  - OpenGameArt: mixed licences. CC-BY needs credit, CC-BY-SA shares alike ([FAQ](https://opengameart.org/content/faq), [snippet]). Record each file's licence.
  - [LibreSprite](https://github.com/LibreSprite/LibreSprite): GPL-2.0 sprite editor.
  - [ComfyUI](https://github.com/Comfy-Org/ComfyUI): GPL-3.0, runs on Windows, project claims large models run on 4 GB.
  - FLUX.2 klein 4B: Apache 2.0, "~8GB VRAM" ([repo](https://github.com/black-forest-labs/flux2)). Other BFL pages say ~13 GB [snippet]. The 9B models are non-commercial.
  - FLUX.1-schnell: apache-2.0 ([model card](https://huggingface.co/black-forest-labs/FLUX.1-schnell), [snippet]).
  - [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo): Apache-2.0; card says it fits 16 GB; 8 GB not stated.
  - [SDXL](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md): CreativeML Open RAIL++-M; claims no rights in outputs; has use restrictions.
- **Interface:** needs the style sheet, sprite sizes and file names. Coloured boxes stand in until ready.

## 8. 3D models and materials

- **Look up:** scale, up axis, forward axis, pivot, triangle budget, texture size. Use glTF for web [GK].
- **Common faults [GK]:** wrong scale or facing, origin at centre instead of feet, too many triangles, missing textures, rough meshes from generators.
- **Script check:** [glTF-Validator](https://github.com/KhronosGroup/glTF-Validator) (Apache-2.0) returns non-zero on errors. [proposed] Also check bounding box, triangle count, pivot and file size. **Eyes:** turntable screenshots from four sides.
- **Assets:**
  - Code: procedural geometry [GK].
  - [Poly Haven](https://polyhaven.com/license) and [ambientCG](https://docs.ambientcg.com/license): CC0.
  - Blender: your artwork is yours ([manual](https://docs.blender.org/manual/en/4.3/getting_started/about/license.html), [snippet]).
  - [TripoSR](https://github.com/VAST-AI-Research/TripoSR): MIT, about 6 GB; Windows not mentioned.
  - [Stable Fast 3D](https://github.com/Stability-AI/stable-fast-3d): about 6 GB; Windows experimental. I did not see its licence text. The [Stability Community License](https://stability.ai/community-license-agreement) is free under US$1M revenue, with registration for commercial use and attribution.
  - [Hunyuan3D-2](https://github.com/Tencent-Hunyuan/Hunyuan3D-2): Windows; shape about 6 GB, shape plus texture 16 GB. Tencent Hunyuan 3D 2.0 Community License: not valid in EU, UK, South Korea; separate licence above 1 million monthly users.
  - [TRELLIS](https://github.com/microsoft/TRELLIS): MIT mostly, but needs 16 GB and is tested on Linux only. Does not fit.
- **Interface:** needs the size and axis sheet. Boxes stand in. Rigging depends on this.

## 9. Animation

- **Look up:** state list, frame counts, which clips loop, and the gameplay frame where a hit lands. In three.js, call `mixer.update(seconds)` each frame ([AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html)).
- **Common faults [GK]:** clip restarts every frame and freezes, no blend, feet slide, clip names do not match the rig, damage not tied to the visible swing.
- **Script check [proposed]:** each game state plays the named clip; clip time advances; one-shots finish and return; event frame matches damage tick. **Eyes:** weight, timing, sliding.
- **Assets:** code tweens; [Quaternius Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html), CC0, 120+ clips in full, only part free. Mixamo: royalty-free for games; no handing out raw files ([Adobe community](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400), [snippet]); needs an Adobe account.
- **Interface:** needs the state list from movement and AI, and a rig or sprite sheet.

## 10. Sound and music

- **Look up:** browsers usually block audio before a click or key press ([MDN](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)).
- **Common faults [GK]:** silent game, a new audio context per sound, stacked loud sounds, music doubling after retry, no mute.
- **Script check [proposed]:** each game event logs its sound once. Read samples with [AnalyserNode](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode): not silent, not clipping. One music source after retry. **Ears:** fit, mix, loop seam, annoyance.
- **Assets:**
  - Code: [ZzFX](https://github.com/KilledByAPixel/ZzFX), MIT, under 1 KB; [jsfxr](https://github.com/chr15m/jsfxr), Unlicense; WebAudio.
  - [Freesound](https://freesound.org/help/faq/): per file CC0, CC BY or CC BY-NC.
  - [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5): music, MIT, under 4 GB, Windows scripts.
  - [Stable Audio Open 1.0](https://huggingface.co/stabilityai/stable-audio-open-1.0): Stability Community License, up to 47 s, better at effects than music; VRAM not stated.
  - AudioCraft: code MIT, weights CC-BY-NC 4.0.
- **Interface:** needs only the event name list.

## 11. Effects and game feel

- **Look up:** shake, flash, particles, tweens and sound layered onto a plain game ([Juice It or Lose It](https://gdcvault.com/play/1016789/Juice-It-or-Lose), [snippet]). Honour reduced motion ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)). No more than three flashes a second, unless below size and brightness limits ([WCAG](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)).
- **Common faults [GK]:** shake moves the HUD or physics, camera never settles, hit pause freezes input or timers, particles never removed.
- **Script check [proposed]:** one effect per event; camera returns to exact position; particle count returns to zero; physics results are the same with effects off; flash rate within limit. **Eyes:** strength and timing.
- **Assets:** all code-drawn.
- **Interface:** needs events and the camera offset. Must not write game state.

## 12. UI and HUD

- **Look up:** text at least 18 px at 1080p on PC, scalable to 200% ([Xbox guideline 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101), archived copy). Contrast 4.5:1 for body text, 3:1 for large text and controls ([MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Understanding_WCAG/Perceivable/Color_contrast)). No meaning by colour alone; remappable controls ([guidelines](https://gameaccessibilityguidelines.com/basic/)).
- **Common faults:** overlap across screen states ([GameXpert-Bench](https://arxiv.org/html/2608.21833)); [GK] small or low-contrast text, HUD not matching state, menus needing a mouse.
- **Script check [proposed]:** at 1280x720 and 1920x1080, in every game state, no boxes overlap or leave the screen; size and contrast pass; HUD text equals state; keyboard alone reaches retry. Canvas UI must report its boxes through the test hook. **Eyes:** clarity.
- **Assets:** HTML/CSS; system fonts.
- **Interface:** needs state field names only.

## Dependencies

Build first, alone [proposed]: the **contract**. It holds the time step, units, input map, state shape, event names, asset list, style sheet and test hook.

| Component | Needs | Can run beside |
|---|---|---|
| Movement | Contract, test floor | Physics if the collision query is agreed; rules, UI, sound, art |
| Physics | Contract | Movement, rules, UI, assets |
| Levels | Movement limits, tile format | Rules, UI, assets |
| AI | Collision, level data | Rules, UI, assets |
| Rules | Event names, state shape | Everything |
| Camera | Player position, bounds | AI, rules, assets |
| 2D art | Style sheet, asset list | All logic, sound |
| 3D models | Size and axis sheet | All logic, sound |
| Animation | Rig or sheet, state list | Sound, UI, levels |
| Sound | Event names | Everything |
| Effects | Events, camera | Sound, art, UI. Integrate late |
| UI | State shape | Everything |

[proposed] Run only one local GPU generation job at a time on 8 GB. Integrate and replay the whole game after each parallel batch.

Unity, Unreal and Godot keep the same loop, but the script check must use each engine's test runner and headless mode [GK]. I did not research those.

## Not found or unclear

- No study that counts faults in AI game code by these twelve types. Most fault lists above are [GK].
- No authoritative numbers for hit pause length or screen shake strength.
- No sourced jump or movement values for 3D games, or vehicle tuning for web physics.
- Kenney's site and the OpenGameArt FAQ refused fetches. Both rest on snippets.
- Adobe's own Mixamo FAQ was not opened.
- FLUX.2 klein 4B memory need conflicts: ~8 GB against ~13 GB.
- Actual speed and quality of any generator on an RTX 4060 laptop: not tested.
- Hunyuan3D is allowed only outside the UK, EU and South Korea. Its licence covers the output too, so a game shared in those places is also affected.
- Unreal's licence, engine asset stores and engine test runners were not checked.
