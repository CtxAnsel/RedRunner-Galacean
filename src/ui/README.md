# UI Module

This module handles all HTML-based UI elements and interactions in the game.

## Scope

The UI module manages screen transitions, HUD updates, and button interactions. It uses DOM manipulation for UI rather than in-engine rendering.

## Contents

| File | Description |
|------|-------------|
| `UIManager.ts` | Main UI controller for screens and HUD |
| `index.ts` | Module exports |

## Directory Structure

```
ui/
├── UIManager.ts
├── index.ts
└── README.md
```

## Lifecycle

1. **Creation**: UIManager is created by SessionManager
2. **Initialization**: Finds HTML elements and sets up event listeners
3. **Active**: Shows/hides screens, updates score and coin displays
4. **Destruction**: Removes event listeners on cleanup

## Dependencies

- `global/GameStateType`: For tracking current game state
- `config/UIConfig`: UI configuration parameters

## Interactions with Other Modules

- **SessionManager** creates UIManager and sets button callbacks
- **GameState** changes trigger UI updates via callbacks
- Keyboard events (Escape) are handled for pause/resume

## Configuration

UIConfig parameters:
- `transitionDuration`: Screen fade animation duration (seconds)
- `loadingDelay`: Time to show loading screen (seconds)

## HTML Elements

The UIManager expects the following elements in index.html:

### Screens
- `#loading-screen`: Loading spinner
- `#start-screen`: Title and start button
- `#pause-screen`: Pause menu
- `#end-screen`: Game over with stats
- `#hud`: In-game score and coin display

### Buttons
- `#start-btn`: Start game
- `#pause-btn`: Pause game
- `#resume-btn`: Resume from pause
- `#restart-btn`: Restart from pause
- `#play-again-btn`: Restart from end screen

### Display Elements
- `#score-value`: Current score
- `#coin-value`: Current coins
- `#final-score`: End screen score
- `#high-score`: End screen high score
- `#final-coins`: End screen coins
