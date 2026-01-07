import { Script } from "@galacean/engine";

export class Spike extends Script {
  private _damage: number = 1;
  
  override onStart(): void {
  }
  
  override onUpdate(_deltaTime: number): void {
  }
  
  public getDamage(): number {
    return this._damage;
  }
}
