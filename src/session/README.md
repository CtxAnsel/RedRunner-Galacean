# Session Module

This module manages per-level/session lifecycle, coordinating all gameplay modules for a single game run.

## Scope

The session module handles everything related to a single game session (one run from start to game over). It creates, coordinates, and destroys per-session modules.

## Contents

| File | Description |
|------|-------------|
| `SessionManager.ts` | Main coordinator for all per-session modules |
| `index.ts` | Module exports |

## Directory Structure

```
session/
├── SessionManager.ts
├── index.ts
└── README.md
```

## Lifecycle

1. **Creation**: SessionManager is created after GameInstance is initialized
2. **Initialization**: `initialize()` creates all per-session modules (character, camera, terrain, UI, input)
3. **Game Start**: `startGame()` begins the game loop
4. **Pause/Resume**: `pauseGame()` / `resumeGame()` handle game pausing
5. **Game End**: `endGame()` finalizes the run and shows end screen
6. **Restart**: `restartGame()` resets everything for a new run
7. **Destruction**: `destroy()` cleans up all session modules

## Dependencies

- `global/GameInstance`: Engine and root entity access
- `global/GameState`: Score and state management
- `input/InputManager`: Player input handling
- `ui/UIManager`: UI display and interactions
- `camera/CameraController`: Camera following
- `character/Character`: Player character
- `terrain/TerrainGenerator`: World generation
- `config/GameConfig`: Configuration parameters

## Interactions with Other Modules

- Creates and owns InputManager, UIManager, CameraController, Character, TerrainGenerator
- Wires up callbacks between modules (e.g., character death -> end game)
- Listens to GameState changes and updates UI accordingly
- Handles game state transitions (start, pause, resume, end)

## Configuration

SessionManager accepts a partial `GameConfig` object to customize:
- Character physics parameters
- Camera behavior
- Terrain generation probabilities
- Collectible and enemy settings
- UI transition timings
