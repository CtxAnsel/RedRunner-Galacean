import {
  Script,
  Vector3,
  MeshRenderer,
  PrimitiveMesh,
  UnlitMaterial,
  Color,
} from "@galacean/engine";
import type { GameManager } from "../core/GameManager";

export class Character extends Script {
  private _gameManager: GameManager | null = null;
  private _isActive: boolean = false;
  private _isDead: boolean = false;
  
  private _velocityX: number = 0;
  private _velocityY: number = 0;
  private _isGrounded: boolean = false;
  
  private readonly _maxRunSpeed: number = 8.0;
  private readonly _runAcceleration: number = 15.0;
  private readonly _jumpStrength: number = 12.0;
  private readonly _gravity: number = 25.0;
  private readonly _groundY: number = 0.5;
  
  private _moveDirection: number = 0;
  private _jumpPressed: boolean = false;
  
  private _meshRenderer: MeshRenderer | null = null;
  private _material: UnlitMaterial | null = null;
  
  override onStart(): void {
    this._setupVisuals();
    this._setupInput();
  }
  
  private _setupVisuals(): void {
    this._meshRenderer = this.entity.addComponent(MeshRenderer);
    this._meshRenderer.mesh = PrimitiveMesh.createCuboid(this.engine, 0.8, 1.2, 0.5);
    
    this._material = new UnlitMaterial(this.engine);
    this._material.baseColor = new Color(0.9, 0.2, 0.2, 1);
    this._meshRenderer.setMaterial(this._material);
  }
  
  private _setupInput(): void {
    document.addEventListener("keydown", (e) => {
      if (!this._isActive || this._isDead) return;
      
      switch (e.code) {
        case "ArrowLeft":
        case "KeyA":
          this._moveDirection = -1;
          break;
        case "ArrowRight":
        case "KeyD":
          this._moveDirection = 1;
          break;
        case "Space":
        case "ArrowUp":
        case "KeyW":
          this._jumpPressed = true;
          break;
      }
    });
    
    document.addEventListener("keyup", (e) => {
      switch (e.code) {
        case "ArrowLeft":
        case "KeyA":
          if (this._moveDirection === -1) this._moveDirection = 0;
          break;
        case "ArrowRight":
        case "KeyD":
          if (this._moveDirection === 1) this._moveDirection = 0;
          break;
      }
    });
  }
  
  override onUpdate(deltaTime: number): void {
    if (!this._isActive || this._isDead) return;
    
    this._handleMovement(deltaTime);
    this._handleJump(deltaTime);
    this._applyGravity(deltaTime);
    this._updatePosition(deltaTime);
    this._checkGroundCollision();
    this._updateScore();
    this._checkDeath();
  }
  
  private _handleMovement(deltaTime: number): void {
    if (this._moveDirection !== 0) {
      this._velocityX += this._moveDirection * this._runAcceleration * deltaTime;
      this._velocityX = Math.max(-this._maxRunSpeed, Math.min(this._maxRunSpeed, this._velocityX));
    } else {
      const deceleration = this._runAcceleration * 2 * deltaTime;
      if (Math.abs(this._velocityX) < deceleration) {
        this._velocityX = 0;
      } else {
        this._velocityX -= Math.sign(this._velocityX) * deceleration;
      }
    }
    
    if (this._velocityX < 2) {
      this._velocityX = Math.max(this._velocityX, 2);
    }
  }
  
  private _handleJump(_deltaTime: number): void {
    if (this._jumpPressed && this._isGrounded) {
      this._velocityY = this._jumpStrength;
      this._isGrounded = false;
    }
    this._jumpPressed = false;
  }
  
  private _applyGravity(deltaTime: number): void {
    if (!this._isGrounded) {
      this._velocityY -= this._gravity * deltaTime;
    }
  }
  
  private _updatePosition(deltaTime: number): void {
    const position = this.entity.transform.position;
    position.x += this._velocityX * deltaTime;
    position.y += this._velocityY * deltaTime;
    this.entity.transform.position = position;
  }
  
  private _checkGroundCollision(): void {
    const position = this.entity.transform.position;
    
    if (position.y <= this._groundY) {
      position.y = this._groundY;
      this.entity.transform.position = position;
      this._velocityY = 0;
      this._isGrounded = true;
    }
  }
  
  private _updateScore(): void {
    if (this._gameManager) {
      this._gameManager.updateScore(this.entity.transform.position.x);
    }
  }
  
  private _checkDeath(): void {
    const position = this.entity.transform.position;
    
    if (position.y < -5) {
      this.die();
    }
  }
  
  public setGameManager(gameManager: GameManager): void {
    this._gameManager = gameManager;
  }
  
  public setActive(active: boolean): void {
    this._isActive = active;
  }
  
  public die(): void {
    if (this._isDead) return;
    
    this._isDead = true;
    this._isActive = false;
    
    if (this._material) {
      this._material.baseColor = new Color(0.3, 0.3, 0.3, 1);
    }
    
    this._gameManager?.endGame();
  }
  
  public reset(): void {
    this._isDead = false;
    this._isActive = true;
    this._velocityX = 0;
    this._velocityY = 0;
    this._isGrounded = false;
    this._moveDirection = 0;
    
    this.entity.transform.setPosition(0, 2, 0);
    
    if (this._material) {
      this._material.baseColor = new Color(0.9, 0.2, 0.2, 1);
    }
  }
  
  public get position(): Vector3 {
    return this.entity.transform.position;
  }
  
  public get isDead(): boolean {
    return this._isDead;
  }
  
  public get isGrounded(): boolean {
    return this._isGrounded;
  }
  
  public collectCoin(): void {
    this._gameManager?.addCoin(1);
  }
  
  public hitEnemy(): void {
    this.die();
  }
}
