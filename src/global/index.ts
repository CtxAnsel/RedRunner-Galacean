/**
 * Global module exports.
 * This module contains all global lifecycle managers and state management.
 */

export { GameInstance } from "./GameInstance";
export { GameResourceManager, ResourceType } from "./GameResourceManager";
export type { ResourceConfig } from "./GameResourceManager";
export { AudioManager } from "./AudioManager";
export { GameState, GameStateType } from "./GameState";
export type { StateChangeCallback, ScoreChangeCallback, CoinChangeCallback } from "./GameState";
