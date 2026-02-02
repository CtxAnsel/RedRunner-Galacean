/**
 * Character configuration parameters.
 * All speed values are in units per second.
 * All distance values are in world units.
 */
export interface CharacterConfig {
  /** Maximum horizontal running speed (units/second) */
  maxRunSpeed: number;
  /** Horizontal acceleration when moving (units/second^2) */
  runAcceleration: number;
  /** Initial vertical velocity when jumping (units/second) */
  jumpStrength: number;
  /** Downward acceleration due to gravity (units/second^2) */
  gravity: number;
  /** Y position of the ground surface (world units) */
  groundY: number;
  /** Minimum forward speed to maintain (units/second) */
  minForwardSpeed: number;
  /** Collision radius for the character (world units) */
  collisionRadius: number;
  /** Y position below which the character dies (world units) */
  deathY: number;
}

/**
 * Camera configuration parameters.
 */
export interface CameraConfig {
  /** X offset from the character (world units) */
  offsetX: number;
  /** Y offset from the character (world units) */
  offsetY: number;
  /** Z position of the camera (world units) */
  offsetZ: number;
  /** Camera follow smoothing speed */
  smoothSpeed: number;
  /** Orthographic camera size */
  orthographicSize: number;
  /** Minimum Y position for the camera (world units) */
  minY: number;
}

/**
 * Terrain generation configuration parameters.
 */
export interface TerrainConfig {
  /** Width of each terrain block (world units) */
  blockWidth: number;
  /** Y position of the ground surface (world units) */
  groundY: number;
  /** Distance ahead to generate terrain (world units) */
  generateDistance: number;
  /** Distance behind to remove terrain (world units) */
  removeDistance: number;
  /** Probability of generating a ground block (0-1) */
  groundProbability: number;
  /** Probability of generating a platform block (0-1) */
  platformProbability: number;
  /** Probability of spawning a coin on ground (0-1) */
  coinSpawnChance: number;
  /** Probability of spawning a spike on ground (0-1) */
  spikeSpawnChance: number;
  /** Probability of spawning a coin on platform (0-1) */
  platformCoinChance: number;
  /** Minimum platform height (world units) */
  platformMinHeight: number;
  /** Maximum platform height (world units) */
  platformMaxHeight: number;
}

/**
 * Collectible configuration parameters.
 */
export interface CollectibleConfig {
  /** Coin collision radius (world units) */
  coinRadius: number;
  /** Coin rotation speed (radians/second) */
  coinRotationSpeed: number;
  /** Coin bobbing speed (cycles/second) */
  coinBobSpeed: number;
  /** Coin bobbing amplitude (world units) */
  coinBobAmount: number;
  /** Points awarded per coin */
  coinValue: number;
}

/**
 * Enemy configuration parameters.
 */
export interface EnemyConfig {
  /** Spike collision radius (world units) */
  spikeRadius: number;
  /** Spike height from ground (world units) */
  spikeHeight: number;
}

/**
 * UI configuration parameters.
 */
export interface UIConfig {
  /** Duration of screen transition animations (seconds) */
  transitionDuration: number;
  /** Delay before showing start screen after loading (seconds) */
  loadingDelay: number;
}

/**
 * Complete game configuration containing all subsystem configs.
 */
export interface GameConfig {
  character: CharacterConfig;
  camera: CameraConfig;
  terrain: TerrainConfig;
  collectible: CollectibleConfig;
  enemy: EnemyConfig;
  ui: UIConfig;
}

/**
 * Default character configuration values.
 */
export const DEFAULT_CHARACTER_CONFIG: CharacterConfig = {
  maxRunSpeed: 8.0,
  runAcceleration: 15.0,
  jumpStrength: 12.0,
  gravity: 25.0,
  groundY: 0.5,
  minForwardSpeed: 2.0,
  collisionRadius: 0.5,
  deathY: -5.0,
};

/**
 * Default camera configuration values.
 */
export const DEFAULT_CAMERA_CONFIG: CameraConfig = {
  offsetX: 5.0,
  offsetY: 3.0,
  offsetZ: 15.0,
  smoothSpeed: 5.0,
  orthographicSize: 6.0,
  minY: 3.0,
};

/**
 * Default terrain configuration values.
 */
export const DEFAULT_TERRAIN_CONFIG: TerrainConfig = {
  blockWidth: 4.0,
  groundY: -0.5,
  generateDistance: 30.0,
  removeDistance: 15.0,
  groundProbability: 0.7,
  platformProbability: 0.15,
  coinSpawnChance: 0.3,
  spikeSpawnChance: 0.15,
  platformCoinChance: 0.4,
  platformMinHeight: 2.0,
  platformMaxHeight: 4.0,
};

/**
 * Default collectible configuration values.
 */
export const DEFAULT_COLLECTIBLE_CONFIG: CollectibleConfig = {
  coinRadius: 0.3,
  coinRotationSpeed: 2.0,
  coinBobSpeed: 3.0,
  coinBobAmount: 0.2,
  coinValue: 1,
};

/**
 * Default enemy configuration values.
 */
export const DEFAULT_ENEMY_CONFIG: EnemyConfig = {
  spikeRadius: 0.3,
  spikeHeight: 0.3,
};

/**
 * Default UI configuration values.
 */
export const DEFAULT_UI_CONFIG: UIConfig = {
  transitionDuration: 0.3,
  loadingDelay: 2.0,
};

/**
 * Complete default game configuration.
 */
export const DEFAULT_GAME_CONFIG: GameConfig = {
  character: DEFAULT_CHARACTER_CONFIG,
  camera: DEFAULT_CAMERA_CONFIG,
  terrain: DEFAULT_TERRAIN_CONFIG,
  collectible: DEFAULT_COLLECTIBLE_CONFIG,
  enemy: DEFAULT_ENEMY_CONFIG,
  ui: DEFAULT_UI_CONFIG,
};

/**
 * Creates a game configuration by merging partial config with defaults.
 * @param partial - Partial configuration to merge
 * @returns Complete game configuration
 */
export function createGameConfig(partial?: Partial<GameConfig>): GameConfig {
  if (!partial) return { ...DEFAULT_GAME_CONFIG };

  return {
    character: { ...DEFAULT_CHARACTER_CONFIG, ...partial.character },
    camera: { ...DEFAULT_CAMERA_CONFIG, ...partial.camera },
    terrain: { ...DEFAULT_TERRAIN_CONFIG, ...partial.terrain },
    collectible: { ...DEFAULT_COLLECTIBLE_CONFIG, ...partial.collectible },
    enemy: { ...DEFAULT_ENEMY_CONFIG, ...partial.enemy },
    ui: { ...DEFAULT_UI_CONFIG, ...partial.ui },
  };
}
