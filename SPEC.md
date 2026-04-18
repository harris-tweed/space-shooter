# Space Shooter — Game Spec

**Engine:** Phaser 3 (TypeScript)  
**Platform:** Browser  
**Orientation:** Vertical scrolling (top-down)

---

## Overview

A retro 2D vertical space shooter. The player pilots a spacecraft through waves of alien enemies, collects power-ups, and fights bosses at the end of each act. Three milestones, each fully playable from start to a win/loss state.

---

## Requirements

### Core Gameplay
- Vertical auto-scrolling space background (parallax layers)
- Player ship moves in 8 directions (keyboard or WASD/arrow keys)
- Player fires a projectile on spacebar or mouse click
- Enemies spawn in formation waves and move downward with simple patterns
- Collision detection: projectile hits enemy, enemy hits player
- Player has **3 lives**; losing all lives → Game Over screen
- Score increases per enemy killed; displayed on HUD

### Power-ups
- Dropped randomly from killed enemies
- Types: **Shield** (absorb one hit), **Double Shot** (split projectile), **Speed Boost** (temporary)
- Represented using gem sprites

### Boss Fights
- Appear at the end of each milestone
- Larger sprite, higher HP, multi-phase attack patterns
- Defeating the boss advances to the next milestone

### High Score / Leaderboard
- Score persisted to `localStorage`
- Top 5 scores shown on the Start and Game Over screens

---

## Pixel Art Assets

### Player
| Asset | Path |
|-------|------|
| Player ships (4 variants) | [top-down-shooter-ship/sprites/](Legacy%20Collection/Assets/Warped/Characters/top-down-shooter-ship/sprites/) |
| Ship spritesheets | [top-down-shooter-ship/spritesheets/](Legacy%20Collection/Assets/Warped/Characters/top-down-shooter-ship/spritesheets/) |
| Engine thrust animation | [top-down-shooter-ship/sprites/thrust/](Legacy%20Collection/Assets/Warped/Characters/top-down-shooter-ship/sprites/thrust/) |
| Alternate spaceship unit | [spaceship-unit/Sprites/](Legacy%20Collection/Assets/Warped/Characters/spaceship-unit/Sprites/) |

### Enemies
| Asset | Path |
|-------|------|
| Enemy ships (3 types) | [top-down-shooter-enemies/sprites/](Legacy%20Collection/Assets/Warped/Characters/top-down-shooter-enemies/sprites/) |
| Enemy death animation | [top-down-shooter-enemies/sprites/enemy-death/](Legacy%20Collection/Assets/Warped/Characters/top-down-shooter-enemies/sprites/enemy-death/) |
| Alien flying enemy | [alien-flying-enemy/sprites/](Legacy%20Collection/Assets/Warped/Characters/alien-flying-enemy/sprites/) |
| Boss | [top-down-boss/PNG/](Legacy%20Collection/Assets/Warped/Characters/top-down-boss/PNG/) |

### Explosions & Effects
| Asset | Path |
|-------|------|
| Explosion variants a–g | [Explosions pack/](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/) |
| Enemy death FX (8-frame) | [EnemyDeath/Sprites/](Legacy%20Collection/Assets/Explosions%20and%20Magic/EnemyDeath/Sprites/) |
| Shooting FX | [Warped shooting fx/](Legacy%20Collection/Assets/Explosions%20and%20Magic/Warped%20shooting%20fx/) |

### Backgrounds
| Asset | Path |
|-------|------|
| Space background (layered) | [space_background_pack/Blue Version/layered/](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/) |
| Top-down space tileset | [top-down-space-environment/PNG/layers/](Legacy%20Collection/Assets/Warped/Environments/top-down-space-environment/PNG/layers/) |
| Sci-fi environment tileset | [sci-fi-environment-background-files/PNG/](Legacy%20Collection/Assets/Warped/Environments/sci-fi-environment-background-files/PNG/) |

### Collectibles & Obstacles
| Asset | Path |
|-------|------|
| Gems (power-up pickups) | [gems/](Legacy%20Collection/Assets/Misc/gems/) |
| Asteroids | [asteroid-fighter Pack/PNG/](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/) |

---

## Milestone 1 — Core Loop

**Playable state:** Player can fly, shoot, die, and reach Game Over or loop indefinitely.

### Scope
- [ ] Phaser 3 project scaffolded (TypeScript, Vite dev server)
- [ ] Parallax scrolling background using [space_background_pack](Legacy%20Collection/Assets/Warped/Environments/space_background_pack/Blue%20Version/layered/)
- [ ] Player ship (`ship 01` from [top-down-shooter-ship](Legacy%20Collection/Assets/Warped/Characters/top-down-shooter-ship/sprites/ship%2001/)) with 8-directional movement
- [ ] Engine thrust animation when moving
- [ ] Single projectile weapon (spacebar to fire, rate-limited)
- [ ] One enemy type (`enemy-01`) spawning in rows, moving straight down
- [ ] Enemy death animation ([EnemyDeath sprites](Legacy%20Collection/Assets/Explosions%20and%20Magic/EnemyDeath/Sprites/)) on hit
- [ ] Explosion effect ([explosion-1-a](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/explosion-1-a/Sprites/)) on player hit
- [ ] 3 lives system — HUD shows remaining lives
- [ ] Score counter — HUD shows current score
- [ ] Game Over screen with score and restart button
- [ ] High score saved to `localStorage`; shown on Game Over screen

### Assets Used
- Background: `space_background_pack/Blue Version/layered/`
- Player: `top-down-shooter-ship/sprites/ship 01/`, `thrust/`
- Enemy: `top-down-shooter-enemies/sprites/enemy-01/`
- FX: `EnemyDeath/Sprites/`, `Explosions pack/explosion-1-a/`

---

## Milestone 2 — Waves, Variety & Power-ups

**Playable state:** Multiple enemy waves with varied patterns; power-ups change gameplay feel; session has a clear arc.

### Scope
- [ ] Wave manager — spawns pre-defined enemy formations (V-shape, grid, side-sweep)
- [ ] Two additional enemy types (`enemy-02`, `enemy-03`) with different movement patterns
- [ ] Alien flying enemy ([alien-flying-enemy](Legacy%20Collection/Assets/Warped/Characters/alien-flying-enemy/sprites/)) as a mini-elite unit
- [ ] Asteroid obstacles ([asteroid-fighter Pack](Legacy%20Collection/Assets/Warped/Misc/asteroid-fighter%20Pack/PNG/)) that damage player on contact
- [ ] Power-up drops from enemies (random 20% chance)
  - **Shield** — absorbs next hit (blue gem)
  - **Double Shot** — splits bullet into two (green gem)
  - **Speed Boost** — 5s movement speed increase (red gem)
- [ ] Shooting FX on player bullets ([Warped shooting fx](Legacy%20Collection/Assets/Explosions%20and%20Magic/Warped%20shooting%20fx/))
- [ ] Varied explosion sizes per enemy type (use explosion variants b–d)
- [ ] Wave clear bonus score
- [ ] Top 5 high score table on Start screen

### Assets Used
- Enemies: `top-down-shooter-enemies/sprites/enemy-02/`, `enemy-03/`, `alien-flying-enemy/sprites/`
- Obstacles: `asteroid-fighter Pack/PNG/`
- Power-ups: `gems/`
- FX: `Warped shooting fx/`, `Explosions pack/explosion-1-b/` through `explosion-1-d/`

---

## Milestone 3 — Boss, Polish & Full Game Loop

**Playable state:** Complete game — intro → waves → boss → victory screen → leaderboard. Replayable.

### Scope
- [ ] Boss fight using [top-down-boss](Legacy%20Collection/Assets/Warped/Characters/top-down-boss/PNG/)
  - Phase 1: moves side-to-side, fires spread shots
  - Phase 2 (50% HP): adds diagonal shots, faster movement
  - Defeat → large explosion sequence ([explosion-1-e through 1-g](Legacy%20Collection/Assets/Explosions%20and%20Magic/Explosions%20pack/))
- [ ] Start screen with title, high score table, and Start button
- [ ] Victory screen after boss defeat, with final score and leaderboard
- [ ] Second background environment mid-game ([sci-fi-environment-background-files](Legacy%20Collection/Assets/Warped/Environments/sci-fi-environment-background-files/PNG/)) to signal act change
- [ ] Alternate player ship selectable on Start screen (ships 02–04)
- [ ] Screen shake on player hit and boss defeat
- [ ] Difficulty scaling — enemy speed and spawn rate increase each wave

### Assets Used
- Boss: `top-down-boss/PNG/`
- Player ships: `top-down-shooter-ship/sprites/ship 02–04/`, `spaceship-unit/Sprites/`
- Background act 2: `sci-fi-environment-background-files/PNG/`
- Boss FX: `Explosions pack/explosion-1-e/`, `explosion-1-f/`, `explosion-1-g/`

---

## Out of Scope
- Audio / music (not in the asset pack)
- Mobile touch controls
- Multiplayer
- Save system beyond `localStorage`
