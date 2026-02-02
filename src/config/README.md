# Config Module

This module contains all game configuration interfaces and default values.

## Scope

The config module centralizes all configurable parameters for the game, making it easy to tune gameplay without modifying code logic.

## Contents

| File | Description |
|------|-------------|
| `GameConfig.ts` | All configuration interfaces and default values |
| `index.ts` | Module exports |

## Directory Structure

```
config/
├── GameConfig.ts
├── index.ts
└── README.md
```

## Lifecycle

Configuration is loaded at module initialization and used throughout the game. Values are immutable at runtime.

## Dependencies

None - this module is standalone and provides types/values to other modules.

## Interactions with Other Modules

All gameplay modules import configuration from this module:
- **Character** uses CharacterConfig
- **CameraController** uses CameraConfig
- **TerrainGenerator** uses TerrainConfig, CollectibleConfig, EnemyConfig
- **UIManager** uses UIConfig
- **SessionManager** uses the complete GameConfig

## Configuration Sections

### CharacterConfig
| Parameter | Default | Unit | Description |
|-----------|---------|------|-------------|
| maxRunSpeed | 8.0 | units/s | Maximum horizontal speed |
| runAcceleration | 15.0 | units/s² | Horizontal acceleration |
| jumpStrength | 12.0 | units/s | Initial jump velocity |
| gravity | 25.0 | units/s² | Downward acceleration |
| groundY | 0.5 | units | Ground surface Y position |
| minForwardSpeed | 2.0 | units/s | Minimum forward speed |
| collisionRadius | 0.5 | units | Character collision radius |
| deathY | -5.0 | units | Death threshold Y position |

### CameraConfig
| Parameter | Default | Unit | Description |
|-----------|---------|------|-------------|
| offsetX | 5.0 | units | X offset from target |
| offsetY | 3.0 | units | Y offset from target |
| offsetZ | 15.0 | units | Z position of camera |
| smoothSpeed | 5.0 | - | Follow interpolation speed |
| orthographicSize | 6.0 | - | Camera orthographic size |
| minY | 3.0 | units | Minimum Y position |

### TerrainConfig
| Parameter | Default | Unit | Description |
|-----------|---------|------|-------------|
| blockWidth | 4.0 | units | Width of terrain blocks |
| groundY | -0.5 | units | Ground surface Y position |
| generateDistance | 30.0 | units | Distance ahead to generate |
| removeDistance | 15.0 | units | Distance behind to remove |
| groundProbability | 0.7 | 0-1 | Chance of ground block |
| platformProbability | 0.15 | 0-1 | Chance of platform |
| coinSpawnChance | 0.3 | 0-1 | Chance of coin on ground |
| spikeSpawnChance | 0.15 | 0-1 | Chance of spike on ground |
| platformCoinChance | 0.4 | 0-1 | Chance of coin on platform |
| platformMinHeight | 2.0 | units | Minimum platform height |
| platformMaxHeight | 4.0 | units | Maximum platform height |

### CollectibleConfig
| Parameter | Default | Unit | Description |
|-----------|---------|------|-------------|
| coinRadius | 0.3 | units | Coin collision radius |
| coinRotationSpeed | 2.0 | rad/s | Coin rotation speed |
| coinBobSpeed | 3.0 | cycles/s | Coin bobbing frequency |
| coinBobAmount | 0.2 | units | Coin bobbing amplitude |
| coinValue | 1 | points | Points per coin |

### EnemyConfig
| Parameter | Default | Unit | Description |
|-----------|---------|------|-------------|
| spikeRadius | 0.3 | units | Spike collision radius |
| spikeHeight | 0.3 | units | Spike Y position |

### UIConfig
| Parameter | Default | Unit | Description |
|-----------|---------|------|-------------|
| transitionDuration | 0.3 | seconds | Screen transition time |
| loadingDelay | 2.0 | seconds | Loading screen duration |

## Usage

```typescript
import { DEFAULT_GAME_CONFIG, createGameConfig } from "./config";

// Use defaults
const config = DEFAULT_GAME_CONFIG;

// Or customize
const customConfig = createGameConfig({
  character: { maxRunSpeed: 10.0 },
  terrain: { coinSpawnChance: 0.5 }
});
```
