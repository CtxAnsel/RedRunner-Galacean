# Terrain Module

This module handles procedural terrain generation, collectibles, and enemies.

## Scope

The terrain module manages the procedural generation of the game world including ground blocks, platforms, coins, and spikes. It generates terrain ahead of the player and cleans up terrain behind.

## Contents

| File | Description |
|------|-------------|
| `TerrainGenerator.ts` | Main procedural generation system |
| `Coin.ts` | Collectible coin with animation |
| `Spike.ts` | Static enemy obstacle |
| `index.ts` | Module exports |

## Directory Structure

```
terrain/
├── TerrainGenerator.ts
├── Coin.ts
├── Spike.ts
├── index.ts
└── README.md
```

## Lifecycle

1. **Creation**: TerrainGenerator is created by SessionManager
2. **Initial Generation**: `generateInitialTerrain()` creates starting terrain
3. **Start**: `startGeneration()` begins continuous generation
4. **Update**: `update()` is called each frame to generate/remove terrain
5. **Stop**: `stopGeneration()` pauses generation (on pause/death)
6. **Reset**: `reset()` destroys all terrain for game restart
7. **Destruction**: All entities are destroyed on cleanup

## Dependencies

- `@galacean/engine`: Engine, Entity, MeshRenderer, etc.
- `config/TerrainConfig`: Terrain generation parameters
- `config/CollectibleConfig`: Coin parameters
- `config/EnemyConfig`: Spike parameters

## Interactions with Other Modules

- **SessionManager** creates and owns TerrainGenerator
- **Character** position determines generation and collision checks
- **GameState** receives coin collection events

## Configuration

TerrainConfig parameters:
- `blockWidth`: Width of each terrain block (default: 4.0 units)
- `groundY`: Y position of ground surface (default: -0.5 units)
- `generateDistance`: Distance ahead to generate (default: 30.0 units)
- `removeDistance`: Distance behind to remove (default: 15.0 units)
- `groundProbability`: Chance of ground block (default: 0.7)
- `platformProbability`: Chance of platform (default: 0.15)
- `coinSpawnChance`: Chance of coin on ground (default: 0.3)
- `spikeSpawnChance`: Chance of spike on ground (default: 0.15)
- `platformCoinChance`: Chance of coin on platform (default: 0.4)
- `platformMinHeight`: Minimum platform height (default: 2.0 units)
- `platformMaxHeight`: Maximum platform height (default: 4.0 units)

CollectibleConfig parameters:
- `coinRadius`: Coin collision radius (default: 0.3 units)
- `coinRotationSpeed`: Rotation speed (default: 2.0 rad/s)
- `coinBobSpeed`: Bobbing frequency (default: 3.0 cycles/s)
- `coinBobAmount`: Bobbing amplitude (default: 0.2 units)

EnemyConfig parameters:
- `spikeRadius`: Spike collision radius (default: 0.3 units)
- `spikeHeight`: Spike Y position (default: 0.3 units)

## Block Types

- **Ground**: Solid ground blocks at base level
- **Platform**: Elevated platforms at random heights
- **Gap**: Empty space (no block generated)

## Collision Detection

The TerrainGenerator performs simple distance-based collision detection:
1. Calculates distance between character and each coin/enemy
2. If distance < sum of radii, collision is detected
3. Coins are deactivated on collection
4. Enemy collision triggers character death
