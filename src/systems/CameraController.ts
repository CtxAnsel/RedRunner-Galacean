import { Script, Entity, Vector3 } from "@galacean/engine";

export class CameraController extends Script {
  private _target: Entity | null = null;
  private _offset: Vector3 = new Vector3(5, 3, 15);
  private _smoothSpeed: number = 5.0;
  private _initialPosition: Vector3 = new Vector3(0, 3, 15);
  
  public setTarget(target: Entity): void {
    this._target = target;
  }
  
  public setOffset(offset: Vector3): void {
    this._offset = offset;
  }
  
  public reset(): void {
    this.entity.transform.position = this._initialPosition.clone();
  }
  
  override onUpdate(deltaTime: number): void {
    if (!this._target) return;
    
    const targetPosition = this._target.transform.position;
    const currentPosition = this.entity.transform.position;
    
    const desiredX = targetPosition.x + this._offset.x;
    const desiredY = Math.max(this._offset.y, targetPosition.y + 1);
    const desiredZ = this._offset.z;
    
    const newX = this._lerp(currentPosition.x, desiredX, this._smoothSpeed * deltaTime);
    const newY = this._lerp(currentPosition.y, desiredY, this._smoothSpeed * deltaTime);
    
    this.entity.transform.setPosition(newX, newY, desiredZ);
  }
  
  private _lerp(start: number, end: number, t: number): number {
    return start + (end - start) * Math.min(1, t);
  }
  
  public shake(intensity: number = 0.5, duration: number = 0.3): void {
    const startTime = Date.now();
    const originalY = this.entity.transform.position.y;
    
    const shakeInterval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed >= duration) {
        clearInterval(shakeInterval);
        return;
      }
      
      const progress = elapsed / duration;
      const currentIntensity = intensity * (1 - progress);
      const offsetY = (Math.random() - 0.5) * 2 * currentIntensity;
      
      const pos = this.entity.transform.position;
      this.entity.transform.setPosition(pos.x, originalY + offsetY, pos.z);
    }, 16);
  }
}
