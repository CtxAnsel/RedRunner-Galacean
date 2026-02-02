# RedRunner - Galacean Engine

A 2D endless runner platformer game built with Galacean Engine (TypeScript). This is a refactored version of the original Unity RedRunner game, reimplemented using modern web technologies.

## Game Overview

RedRunner is an endless runner where players control a red character running through procedurally generated terrain. The core gameplay loop consists of running automatically forward while the player controls jumping to avoid obstacles (spikes) and collect coins. The game ends when the player hits an obstacle or falls off the terrain.

### Core Game Loop

1. Character automatically moves forward at increasing speed
2. Player jumps to avoid spikes and gaps
3. Collect coins for bonus points
4. Score increases based on distance traveled
5. Game ends on collision with enemy or falling
6. High scores are persisted locally

## Tech Stack

- **Engine**: Galacean Engine v1.6.13
- **Physics**: @galacean/engine-physics-lite v1.6.13
- **Language**: TypeScript 5.9+
- **Build Tool**: Vite 7.3+
- **Platform**: Web (WebGL)

## System Design

### Architecture Overview

The game follows a modular architecture with clear separation of concerns. The system is divided into global lifecycle managers and per-session modules.

```
┌─────────────────────────────────────────────────────────────────┐
│                        GameInstance                              │
│  (Global Singleton - Engine, Scene, Resources, Audio, State)    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       SessionManager                             │
│  (Per-Session Lifecycle - Coordinates all gameplay modules)     │
└─────────────────────────────────────────────────────────────────┘
          │              │              │              │
          ▼              ▼              ▼              ▼
    ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
    │Character │  │  Camera  │  │ Terrain  │  │    UI    │
    │          │  │Controller│  │Generator │  │ Manager  │
    └──────────┘  └──────────┘  └──────────┘  └──────────┘
          │
          ▼
    ┌──────────┐
    │  Input   │
    │ Manager  │
    └──────────┘
```

### Module Dependencies

| Module | Dependencies | Description |
|--------|--------------|-------------|
| GameInstance | Engine, Physics | Global lifecycle, engine management |
| GameResourceManager | Engine | Asset loading and caching |
| AudioManager | Web Audio API | Sound playback |
| GameState | None | Score, coins, state management |
| InputManager | None | Keyboard input handling |
| UIManager | GameState | HTML UI management |
| CameraController | Config | Camera following behavior |
| Character | Input, Config | Player character physics |
| TerrainGenerator | Engine, Config | Procedural world generation |
| SessionManager | All above | Session coordination |

### Module Interactions

1. **GameInstance** initializes the engine and creates global managers
2. **SessionManager** creates per-session modules and wires them together
3. **InputManager** sends actions to **Character**
4. **Character** updates **GameState** with score and triggers events
5. **TerrainGenerator** checks collisions and notifies **Character**
6. **UIManager** listens to **GameState** changes and updates display
7. **CameraController** follows **Character** position

## Directory Structure

```
src/
├── main.ts                 # Entry point
├── assets/                 # Game resources
│   ├── texture/           # Texture files
│   ├── sprite/            # Sprite sheets
│   ├── sound/             # Audio files
│   └── ...                # Other asset types
├── config/                 # Configuration files
│   ├── GameConfig.ts      # All game parameters
│   └── index.ts
├── global/                 # Global lifecycle managers
│   ├── GameInstance.ts    # Main game singleton
│   ├── GameResourceManager.ts
│   ├── AudioManager.ts
│   ├── GameState.ts
│   └── index.ts
├── session/                # Per-session managers
│   ├── SessionManager.ts  # Session coordinator
│   └── index.ts
├── input/                  # Input handling
│   ├── InputManager.ts
│   └── index.ts
├── ui/                     # UI management
│   ├── UIManager.ts
│   └── index.ts
├── camera/                 # Camera control
│   ├── CameraController.ts
│   └── index.ts
├── character/              # Player character
│   ├── Character.ts
│   └── index.ts
└── terrain/                # World generation
    ├── TerrainGenerator.ts
    ├── Coin.ts
    ├── Spike.ts
    └── index.ts
```

## Configuration

All game parameters are centralized in `src/config/GameConfig.ts`. Key configuration sections:

- **CharacterConfig**: Movement speed, jump strength, gravity
- **CameraConfig**: Follow offset, smoothing, orthographic size
- **TerrainConfig**: Block size, generation probabilities, spawn rates
- **CollectibleConfig**: Coin size, animation parameters
- **EnemyConfig**: Spike collision parameters
- **UIConfig**: Transition durations

## Entry Point

The game starts from `src/main.ts`, which:
1. Gets the canvas element from the HTML
2. Initializes the GameInstance singleton
3. Creates a SessionManager
4. Starts the engine loop

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens the game at `http://localhost:5173`

### Build

```bash
npm run build
```

### Type Checking

```bash
npm run typecheck
```

## Controls

- **Arrow Keys** or **A/D**: Move left/right
- **Space** or **W** or **Arrow Up**: Jump
- **Escape**: Pause/Resume game

## License

MIT
