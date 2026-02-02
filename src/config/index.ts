/**
 * Configuration module exports.
 * This module contains all game configuration interfaces and default values.
 */

export {
  DEFAULT_GAME_CONFIG,
  DEFAULT_CHARACTER_CONFIG,
  DEFAULT_CAMERA_CONFIG,
  DEFAULT_TERRAIN_CONFIG,
  DEFAULT_COLLECTIBLE_CONFIG,
  DEFAULT_ENEMY_CONFIG,
  DEFAULT_UI_CONFIG,
  createGameConfig,
} from "./GameConfig";

export type {
  GameConfig,
  CharacterConfig,
  CameraConfig,
  TerrainConfig,
  CollectibleConfig,
  EnemyConfig,
  UIConfig,
} from "./GameConfig";
