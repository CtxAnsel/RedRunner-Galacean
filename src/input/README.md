# Input Module

This module handles all keyboard input processing and provides an abstraction layer between raw keyboard events and game actions.

## Scope

The input module captures keyboard events and translates them into game actions. It supports configurable key bindings and provides both event-driven and polling-based input access.

## Contents

| File | Description |
|------|-------------|
| `InputManager.ts` | Main input handler with key bindings and action callbacks |
| `index.ts` | Module exports |

## Directory Structure

```
input/
├── InputManager.ts
├── index.ts
└── README.md
```

## Lifecycle

1. **Creation**: InputManager is created by SessionManager
2. **Active**: Listens to keyboard events and triggers callbacks
3. **Enable/Disable**: Can be toggled during pause states
4. **Destruction**: Removes event listeners on cleanup

## Dependencies

None - this module is standalone.

## Interactions with Other Modules

- **Character** uses InputManager for movement and jump input
- **SessionManager** creates and owns the InputManager
- **UIManager** handles Escape key separately for pause/resume

## Configuration

Default key bindings:
- **Move Left**: ArrowLeft, KeyA
- **Move Right**: ArrowRight, KeyD
- **Jump**: Space, ArrowUp, KeyW
- **Pause**: Escape

Key bindings can be customized via `setKeyBinding()` method.

## Usage

```typescript
const inputManager = new InputManager();

// Event-driven approach
inputManager.onAction((action, pressed) => {
  if (action === InputAction.Jump && pressed) {
    character.jump();
  }
});

// Polling approach
const horizontal = inputManager.getHorizontalAxis(); // -1, 0, or 1
const jumping = inputManager.isJumpPressed();
```
