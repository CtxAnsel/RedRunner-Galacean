import { Script, Entity, Vector3 } from "@galacean/engine";
import { CameraConfig, DEFAULT_CAMERA_CONFIG } from "../config";

/**
 * CameraController manages the game camera's position and behavior.
 * It follows the target entity (typically the player character) with smooth interpolation
 * and supports camera shake effects for impact feedback.
 * 
 * Features:
 * - Smooth camera following with configurable speed
 * - Configurable offset from target
 * - Camera shake effect for impacts
 * - Minimum Y position constraint
 */
export class CameraController extends Script {
  private _target: Entity | null = null;
  private _config: CameraConfig;
  private _initialPosition: Vector3;
  private _shakeOffset: Vector3 = new Vector3(0, 0, 0);
  private _isShaking: boolean = false;

  /**
   * Creates a new CameraController with the given configuration.
   * Uses default configuration if not provided.
   */
  constructor(entity: Entity) {
    super(entity);
    this._config = { ...DEFAULT_CAMERA_CONFIG };
    this._initialPosition = new Vector3(0, this._config.offsetY, this._config.offsetZ);
  }

  /**
   * Sets the target entity for the camera to follow.
   * @param target - The entity to follow (usually the player character)
   */
  public setTarget(target: Entity): void {
    this._target = target;
  }

  /**
   * Gets the current target entity.
   * @returns The target entity or null if not set
   */
  public getTarget(): Entity | null {
    return this._target;
  }

  /**
   * Updates the camera configuration.
   * @param config - Partial configuration to merge with current config
   */
  public setConfig(config: Partial<CameraConfig>): void {
    this._config = { ...this._config, ...config };
  }

  /**
   * Gets the current camera configuration.
   * @returns Copy of the current configuration
   */
  public getConfig(): CameraConfig {
    return { ...this._config };
  }

  /**
   * Sets the camera offset from the target.
   * @param x - X offset (world units)
   * @param y - Y offset (world units)
   * @param z - Z offset (world units)
   */
  public setOffset(x: number, y: number, z: number): void {
    this._config.offsetX = x;
    this._config.offsetY = y;
    this._config.offsetZ = z;
  }

  /**
   * Resets the camera to its initial position.
   * Useful when restarting the game.
   */
  public reset(): void {
    this.entity.transform.position = this._initialPosition.clone();
    this._shakeOffset.set(0, 0, 0);
    this._isShaking = false;
  }

  /**
   * Called every frame to update the camera position.
   * @param deltaTime - Time elapsed since last frame (seconds)
   */
  override onUpdate(deltaTime: number): void {
    if (!this._target) return;

    const targetPosition = this._target.transform.position;
    const currentPosition = this.entity.transform.position;

    const desiredX = targetPosition.x + this._config.offsetX;
    const desiredY = Math.max(
      this._config.minY,
      targetPosition.y + this._config.offsetY
    );
    const desiredZ = this._config.offsetZ;

    const smoothFactor = this._config.smoothSpeed * deltaTime;
    const newX = this._lerp(currentPosition.x, desiredX, smoothFactor);
    const newY = this._lerp(currentPosition.y, desiredY, smoothFactor);

    this.entity.transform.setPosition(
      newX + this._shakeOffset.x,
      newY + this._shakeOffset.y,
      desiredZ
    );
  }

  /**
   * Linear interpolation between two values.
   * @param start - Starting value
   * @param end - Target value
   * @param t - Interpolation factor (0-1)
   * @returns Interpolated value
   */
  private _lerp(start: number, end: number, t: number): number {
    return start + (end - start) * Math.min(1, t);
  }

  /**
   * Triggers a camera shake effect.
   * @param intensity - Maximum shake offset (world units, default: 0.5)
   * @param duration - Duration of the shake effect (seconds, default: 0.3)
   */
  public shake(intensity: number = 0.5, duration: number = 0.3): void {
    if (this._isShaking) return;

    this._isShaking = true;
    const startTime = Date.now();

    const shakeInterval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      
      if (elapsed >= duration) {
        clearInterval(shakeInterval);
        this._shakeOffset.set(0, 0, 0);
        this._isShaking = false;
        return;
      }

      const progress = elapsed / duration;
      const currentIntensity = intensity * (1 - progress);
      
      this._shakeOffset.x = (Math.random() - 0.5) * 2 * currentIntensity;
      this._shakeOffset.y = (Math.random() - 0.5) * 2 * currentIntensity;
    }, 16);
  }

  /**
   * Checks if the camera is currently shaking.
   * @returns True if shake effect is active
   */
  public get isShaking(): boolean {
    return this._isShaking;
  }
}
