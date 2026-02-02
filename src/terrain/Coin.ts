import { Script, Entity } from "@galacean/engine";

/**
 * Configuration for coin behavior.
 */
export interface CoinConfig {
  /** Rotation speed in radians per second */
  rotationSpeed: number;
  /** Bobbing animation speed in cycles per second */
  bobSpeed: number;
  /** Bobbing amplitude in world units */
  bobAmount: number;
}

/**
 * Default coin configuration.
 */
const DEFAULT_COIN_CONFIG: CoinConfig = {
  rotationSpeed: 2.0,
  bobSpeed: 3.0,
  bobAmount: 0.2,
};

/**
 * Coin is a collectible entity that rotates and bobs up and down.
 * When collected by the player, it awards points and disappears.
 * 
 * Features:
 * - Continuous rotation animation
 * - Vertical bobbing motion
 * - Configurable animation parameters
 */
export class Coin extends Script {
  private _config: CoinConfig;
  private _initialY: number = 0;
  private _time: number = 0;

  /**
   * Creates a new Coin with the given configuration.
   */
  constructor(entity: Entity) {
    super(entity);
    this._config = { ...DEFAULT_COIN_CONFIG };
  }

  /**
   * Called when the script starts.
   * Stores the initial Y position for bobbing animation.
   */
  override onStart(): void {
    this._initialY = this.entity.transform.position.y;
    this._time = Math.random() * Math.PI * 2;
  }

  /**
   * Updates the coin configuration.
   * @param config - Partial configuration to merge
   */
  public setConfig(config: Partial<CoinConfig>): void {
    this._config = { ...this._config, ...config };
  }

  /**
   * Gets the current coin configuration.
   * @returns Copy of the current configuration
   */
  public getConfig(): CoinConfig {
    return { ...this._config };
  }

  /**
   * Called every frame to update the coin's animation.
   * @param deltaTime - Time elapsed since last frame (seconds)
   */
  override onUpdate(deltaTime: number): void {
    this._time += deltaTime;

    const rotation = this.entity.transform.rotation;
    rotation.y += this._config.rotationSpeed * deltaTime * 60;
    this.entity.transform.rotation = rotation;

    const pos = this.entity.transform.position;
    pos.y = this._initialY + Math.sin(this._time * this._config.bobSpeed) * this._config.bobAmount;
    this.entity.transform.position = pos;
  }
}
