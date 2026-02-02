# Camera Module

This module handles camera control and following behavior in the game.

## Scope

The camera module manages the game camera's position, following the player character with smooth interpolation and providing camera shake effects for impact feedback.

## Contents

| File | Description |
|------|-------------|
| `CameraController.ts` | Script component for camera following and effects |
| `index.ts` | Module exports |

## Directory Structure

```
camera/
├── CameraController.ts
├── index.ts
└── README.md
```

## Lifecycle

1. **Creation**: CameraController is added as a Script component to the camera entity
2. **Target Set**: `setTarget()` is called with the character entity
3. **Update**: `onUpdate()` is called every frame to follow the target
4. **Reset**: `reset()` returns camera to initial position on game restart
5. **Destruction**: Entity destruction handles cleanup

## Dependencies

- `@galacean/engine`: Script, Entity, Vector3
- `config/CameraConfig`: Camera configuration parameters

## Interactions with Other Modules

- **SessionManager** creates the camera entity and adds CameraController
- **Character** entity is set as the follow target
- **SessionManager** calls `shake()` on character death

## Configuration

CameraConfig parameters:
- `offsetX`: Horizontal offset from target (default: 5.0 units)
- `offsetY`: Vertical offset from target (default: 3.0 units)
- `offsetZ`: Z position of camera (default: 15.0 units)
- `smoothSpeed`: Follow interpolation speed (default: 5.0)
- `orthographicSize`: Camera orthographic size (default: 6.0)
- `minY`: Minimum Y position constraint (default: 3.0 units)

## Features

- **Smooth Following**: Camera smoothly interpolates to target position
- **Offset Control**: Configurable offset from target
- **Y Constraint**: Camera won't go below minimum Y
- **Camera Shake**: Impact feedback effect with configurable intensity and duration
