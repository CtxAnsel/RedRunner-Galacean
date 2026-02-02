import {
  Script,
  Vector3,
  MeshRenderer,
  PrimitiveMesh,
  UnlitMaterial,
  Color,
  Entity,
} from "@galacean/engine";
import { CharacterConfig, DEFAULT_CHARACTER_CONFIG } from "../config";
import { InputManager, InputAction } from "../input";

/**
 * Callback type for character death events.
 */
export type CharacterDeathCallback = () => void;

/**
 * Callback type for coin collection events.
 */
export type CoinCollectCallback = () => void;

/**
 * Character is the main player-controlled entity in the game.
 * It handles movement, jumping, physics simulation, and collision detection.
 * 
 * Features:
 * - Horizontal movement with acceleration and deceleration
 * - Jump mechanics with gravity simulation
 * - Ground collision detection
 * - Death detection (falling below threshold)
 * - Visual representation using primitive mesh
 * - Event callbacks for death and coin collection
 */
export class Character extends Script {
  private _config: CharacterConfig;
  private _inputManager: InputManager | null = null;
  private _isActive: boolean = false;
  private _isDead: boolean = false;

  private _velocityX: number = 0;
  private _velocityY: number = 0;
  private _isGrounded: boolean = false;

  private _meshRenderer: MeshRenderer | null = null;
  private _material: UnlitMaterial | null = null;
  private _normalColor: Color = new Color(0.9, 0.2, 0.2, 1);
  private _deadColor: Color = new Color(0.3, 0.3, 0.3, 1);

  private _deathCallbacks: CharacterDeathCallback[] = [];
  private _coinCollectCallbacks: CoinCollectCallback[] = [];
  private _scoreUpdateCallback: ((x: number) => void) | null = null;

  /**
   * Creates a new Character with the given configuration.
   * Uses default configuration if not provided.
   */
  constructor(entity: Entity) {
    super(entity);
    this._config = { ...DEFAULT_CHARACTER_CONFIG };
  }

  /**
   * Called when the script starts.
   * Sets up visual representation.
   */
  override onStart(): void {
    this._setupVisuals();
  }

  /**
   * Sets up the character's visual mesh.
   */
  private _setupVisuals(): void {
    this._meshRenderer = this.entity.addComponent(MeshRenderer);
    this._meshRenderer.mesh = PrimitiveMesh.createCuboid(this.engine, 0.8, 1.2, 0.5);

    this._material = new UnlitMaterial(this.engine);
    this._material.baseColor = this._normalColor.clone();
    this._meshRenderer.setMaterial(this._material);
  }

  /**
   * Sets the input manager for handling player input.
   * @param inputManager - The InputManager instance
   */
  public setInputManager(inputManager: InputManager): void {
    this._inputManager = inputManager;
  }

  /**
   * Updates the character configuration.
   * @param config - Partial configuration to merge with current config
   */
  public setConfig(config: Partial<CharacterConfig>): void {
    this._config = { ...this._config, ...config };
  }

  /**
   * Gets the current character configuration.
   * @returns Copy of the current configuration
   */
  public getConfig(): CharacterConfig {
    return { ...this._config };
  }

  /**
   * Sets the callback for score updates.
   * @param callback - Function to call with the character's X position
   */
  public setScoreUpdateCallback(callback: (x: number) => void): void {
    this._scoreUpdateCallback = callback;
  }

  /**
   * Registers a callback for character death events.
   * @param callback - Function to call when character dies
   * @returns Function to unregister the callback
   */
  public onDeath(callback: CharacterDeathCallback): () => void {
    this._deathCallbacks.push(callback);
    return () => {
      const index = this._deathCallbacks.indexOf(callback);
      if (index !== -1) {
        this._deathCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Registers a callback for coin collection events.
   * @param callback - Function to call when a coin is collected
   * @returns Function to unregister the callback
   */
  public onCoinCollect(callback: CoinCollectCallback): () => void {
    this._coinCollectCallbacks.push(callback);
    return () => {
      const index = this._coinCollectCallbacks.indexOf(callback);
      if (index !== -1) {
        this._coinCollectCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Called every frame to update the character.
   * @param deltaTime - Time elapsed since last frame (seconds)
   */
  override onUpdate(deltaTime: number): void {
    if (!this._isActive || this._isDead) return;

    this._handleMovement(deltaTime);
    this._handleJump();
    this._applyGravity(deltaTime);
    this._updatePosition(deltaTime);
    this._checkGroundCollision();
    this._updateScore();
    this._checkDeath();
  }

  /**
   * Handles horizontal movement based on input.
   * @param deltaTime - Time elapsed since last frame (seconds)
   */
  private _handleMovement(deltaTime: number): void {
    if (!this._inputManager) return;

    const moveDirection = this._inputManager.getHorizontalAxis();

    if (moveDirection !== 0) {
      this._velocityX += moveDirection * this._config.runAcceleration * deltaTime;
      this._velocityX = Math.max(
        -this._config.maxRunSpeed,
        Math.min(this._config.maxRunSpeed, this._velocityX)
      );
    } else {
      const deceleration = this._config.runAcceleration * 2 * deltaTime;
      if (Math.abs(this._velocityX) < deceleration) {
        this._velocityX = this._config.minForwardSpeed;
      } else {
        this._velocityX -= Math.sign(this._velocityX) * deceleration;
      }
    }

    if (this._velocityX < this._config.minForwardSpeed) {
      this._velocityX = this._config.minForwardSpeed;
    }
  }

  /**
   * Handles jump input.
   */
  private _handleJump(): void {
    if (!this._inputManager) return;

    if (this._inputManager.isActionActive(InputAction.Jump) && this._isGrounded) {
      this._velocityY = this._config.jumpStrength;
      this._isGrounded = false;
    }
  }

  /**
   * Applies gravity to vertical velocity.
   * @param deltaTime - Time elapsed since last frame (seconds)
   */
  private _applyGravity(deltaTime: number): void {
    if (!this._isGrounded) {
      this._velocityY -= this._config.gravity * deltaTime;
    }
  }

  /**
   * Updates the character's position based on velocity.
   * @param deltaTime - Time elapsed since last frame (seconds)
   */
  private _updatePosition(deltaTime: number): void {
    const position = this.entity.transform.position;
    position.x += this._velocityX * deltaTime;
    position.y += this._velocityY * deltaTime;
    this.entity.transform.position = position;
  }

  /**
   * Checks for ground collision and adjusts position.
   */
  private _checkGroundCollision(): void {
    const position = this.entity.transform.position;

    if (position.y <= this._config.groundY) {
      position.y = this._config.groundY;
      this.entity.transform.position = position;
      this._velocityY = 0;
      this._isGrounded = true;
    }
  }

  /**
   * Updates the score based on character position.
   */
  private _updateScore(): void {
    if (this._scoreUpdateCallback) {
      this._scoreUpdateCallback(this.entity.transform.position.x);
    }
  }

  /**
   * Checks if the character has fallen below the death threshold.
   */
  private _checkDeath(): void {
    const position = this.entity.transform.position;

    if (position.y < this._config.deathY) {
      this.die();
    }
  }

  /**
   * Activates or deactivates the character.
   * @param active - Whether the character should be active
   */
  public setActive(active: boolean): void {
    this._isActive = active;
    if (this._inputManager) {
      if (active) {
        this._inputManager.enable();
      } else {
        this._inputManager.disable();
        this._inputManager.resetPressedKeys();
      }
    }
  }

  /**
   * Checks if the character is active.
   * @returns True if active
   */
  public get isActive(): boolean {
    return this._isActive;
  }

  /**
   * Kills the character and triggers death callbacks.
   */
  public die(): void {
    if (this._isDead) return;

    this._isDead = true;
    this._isActive = false;

    if (this._material) {
      this._material.baseColor = this._deadColor.clone();
    }

    for (const callback of this._deathCallbacks) {
      callback();
    }
  }

  /**
   * Resets the character to initial state.
   */
  public reset(): void {
    this._isDead = false;
    this._isActive = true;
    this._velocityX = 0;
    this._velocityY = 0;
    this._isGrounded = false;

    this.entity.transform.setPosition(0, 2, 0);

    if (this._material) {
      this._material.baseColor = this._normalColor.clone();
    }

    if (this._inputManager) {
      this._inputManager.resetPressedKeys();
    }
  }

  /**
   * Gets the character's current position.
   * @returns The position vector
   */
  public get position(): Vector3 {
    return this.entity.transform.position;
  }

  /**
   * Checks if the character is dead.
   * @returns True if dead
   */
  public get isDead(): boolean {
    return this._isDead;
  }

  /**
   * Checks if the character is on the ground.
   * @returns True if grounded
   */
  public get isGrounded(): boolean {
    return this._isGrounded;
  }

  /**
   * Gets the character's collision radius.
   * @returns The collision radius in world units
   */
  public get collisionRadius(): number {
    return this._config.collisionRadius;
  }

  /**
   * Called when the character collects a coin.
   * Triggers coin collection callbacks.
   */
  public collectCoin(): void {
    for (const callback of this._coinCollectCallbacks) {
      callback();
    }
  }

  /**
   * Called when the character hits an enemy.
   * Triggers death.
   */
  public hitEnemy(): void {
    this.die();
  }
}
