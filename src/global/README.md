# Global Module

This module contains all global lifecycle managers that persist throughout the entire game session.

## Scope

The global module manages engine-level resources and state that exist for the lifetime of the application, regardless of individual game sessions (runs).

## Contents

| File | Description |
|------|-------------|
| `GameInstance.ts` | Singleton managing Galacean engine, scene, and global managers |
| `GameResourceManager.ts` | Unified resource loading, caching, and preloading |
| `AudioManager.ts` | Web Audio API wrapper for music and sound effects |
| `GameState.ts` | Global game state including scores and coins |
| `index.ts` | Module exports |

## Directory Structure

```
global/
├── GameInstance.ts
├── GameResourceManager.ts
├── AudioManager.ts
├── GameState.ts
├── index.ts
└── README.md
```

## Lifecycle

1. **Initialization**: `GameInstance.initialize()` is called once at application start
2. **Running**: Engine runs continuously, managers are available globally
3. **Destruction**: `GameInstance.destroy()` cleans up all resources on application exit

## Dependencies

- `@galacean/engine`: Core engine types (Engine, Scene, Entity)
- `@galacean/engine-physics-lite`: Physics system

## Interactions with Other Modules

- **SessionManager** accesses GameInstance to get engine and root entity
- **SessionManager** uses GameState for score/coin tracking
- **UIManager** listens to GameState changes
- **TerrainGenerator** uses engine from GameInstance for mesh creation

## Configuration

GameState loads/saves the following to localStorage:
- `redrunner_highScore`: All-time high score
- `redrunner_lastScore`: Score from last run
- `redrunner_totalCoins`: Total coins collected

AudioManager loads/saves:
- `redrunner_audioMuted`: Mute state preference
