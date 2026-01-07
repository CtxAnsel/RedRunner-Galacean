import { Script } from "@galacean/engine";

export class Coin extends Script {
  private _rotationSpeed: number = 2.0;
  private _bobSpeed: number = 3.0;
  private _bobAmount: number = 0.2;
  private _initialY: number = 0;
  private _time: number = 0;
  
  override onStart(): void {
    this._initialY = this.entity.transform.position.y;
    this._time = Math.random() * Math.PI * 2;
  }
  
  override onUpdate(deltaTime: number): void {
    this._time += deltaTime;
    
    const rotation = this.entity.transform.rotation;
    rotation.y += this._rotationSpeed * deltaTime * 60;
    this.entity.transform.rotation = rotation;
    
    const pos = this.entity.transform.position;
    pos.y = this._initialY + Math.sin(this._time * this._bobSpeed) * this._bobAmount;
    this.entity.transform.position = pos;
  }
}
