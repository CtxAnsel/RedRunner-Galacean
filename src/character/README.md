# Character Module

This module handles the player character's behavior, physics, and interactions.

## Scope

The character module manages the main player-controlled entity including movement, jumping, physics simulation, collision detection, and death handling.

## Contents

| File | Description |
|------|-------------|
| `Character.ts` | Main player character Script component |
| `index.ts` | Module exports |

## Directory Structure

```
character/
├── Character.ts
├── index.ts
└── README.md
```

## Lifecycle

1. **Creation**: Character is added as a Script component to the character entity
2. **Start**: `onStart()` sets up visual mesh
3. **Input Setup**: `setInputManager()` connects input handling
4. **Update**: `onUpdate()` handles physics and movement each frame
5. **Reset**: `reset()` returns character to initial state on game restart
6. **Death**: `die()` triggers death callbacks and disables character
7. **Destruction**: Entity destruction handles cleanup

## Dependencies

- `@galacean/engine`: Script, Entity, Vector3, MeshRenderer, etc.
- `config/CharacterConfig`: Character configuration parameters
- `input/InputManager`: For reading player input

## Interactions with Other Modules

- **SessionManager** creates the character entity and adds Character component
- **InputManager** provides movement and jump input
- **CameraController** follows the character entity
- **TerrainGenerator** checks collisions with character
- **GameState** receives score updates based on character position

## Configuration

CharacterConfig parameters:
- `maxRunSpeed`: Maximum horizontal speed (default: 8.0 units/s)
- `runAcceleration`: Horizontal acceleration (default: 15.0 units/s²)
- `jumpStrength`: Initial jump velocity (default: 12.0 units/s)
- `gravity`: Downward acceleration (default: 25.0 units/s²)
- `groundY`: Ground surface Y position (default: 0.5 units)
- `minForwardSpeed`: Minimum forward speed (default: 2.0 units/s)
- `collisionRadius`: Collision detection radius (default: 0.5 units)
- `deathY`: Y position below which character dies (default: -5.0 units)

## Events

The Character emits the following events via callbacks:
- **onDeath**: Called when character dies (hit enemy or fell)
- **onCoinCollect**: Called when character collects a coin

## Physics

The character uses simple physics simulation:
1. Horizontal movement with acceleration/deceleration
2. Minimum forward speed maintained (endless runner style)
3. Gravity applied when not grounded
4. Ground collision at configurable Y position
5. Death triggered when falling below threshold
