import { Script, Entity } from "@galacean/engine";

/**
 * Spike is a static enemy that kills the player on contact.
 * It represents a hazard that the player must avoid or jump over.
 * 
 * Features:
 * - Static obstacle behavior
 * - Configurable damage value
 */
export class Spike extends Script {
  private _damage: number = 1;

  /**
   * Creates a new Spike.
   */
  constructor(entity: Entity) {
    super(entity);
  }

  /**
   * Called when the script starts.
   */
  override onStart(): void {}

  /**
   * Called every frame.
   * @param _deltaTime - Time elapsed since last frame (unused)
   */
  override onUpdate(_deltaTime: number): void {}

  /**
   * Gets the damage value of this spike.
   * @returns The damage amount
   */
  public getDamage(): number {
    return this._damage;
  }

  /**
   * Sets the damage value of this spike.
   * @param damage - The damage amount
   */
  public setDamage(damage: number): void {
    this._damage = damage;
  }
}
