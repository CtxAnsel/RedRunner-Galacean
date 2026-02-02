import {
  Engine,
  Entity,
  MeshRenderer,
  PrimitiveMesh,
  UnlitMaterial,
  Color,
} from "@galacean/engine";
import { TerrainConfig, CollectibleConfig, EnemyConfig, DEFAULT_TERRAIN_CONFIG, DEFAULT_COLLECTIBLE_CONFIG, DEFAULT_ENEMY_CONFIG } from "../config";
import { Coin } from "./Coin";
import { Spike } from "./Spike";

/**
 * Block type enumeration for terrain generation.
 */
export enum BlockType {
  Ground = "ground",
  Platform = "platform",
  Gap = "gap",
}

/**
 * Data structure for tracking generated blocks.
 */
export interface BlockData {
  /** The entity representing the block */
  entity: Entity;
  /** X position of the block's left edge */
  x: number;
  /** Width of the block */
  width: number;
  /** Type of the block */
  type: BlockType;
}

/**
 * Callback type for collision events.
 */
export type CollisionCallback = (type: "coin" | "enemy") => void;

/**
 * TerrainGenerator handles procedural generation of the game world.
 * It creates ground blocks, platforms, coins, and enemies as the player progresses.
 * 
 * Features:
 * - Procedural terrain generation based on player position
 * - Automatic cleanup of off-screen elements
 * - Configurable generation parameters
 * - Collision detection for collectibles and enemies
 */
export class TerrainGenerator {
  private _engine: Engine;
  private _rootEntity: Entity;
  private _config: TerrainConfig;
  private _collectibleConfig: CollectibleConfig;
  private _enemyConfig: EnemyConfig;

  private _blocks: BlockData[] = [];
  private _collectables: Entity[] = [];
  private _enemies: Entity[] = [];

  private _lastBlockX: number = 0;
  private _isGenerating: boolean = false;

  private _groundMaterial: UnlitMaterial;
  private _platformMaterial: UnlitMaterial;
  private _coinMaterial: UnlitMaterial;
  private _spikeMaterial: UnlitMaterial;

  private _collisionCallback: CollisionCallback | null = null;

  /**
   * Creates a new TerrainGenerator.
   * @param engine - The Galacean engine instance
   * @param rootEntity - The root entity to parent generated objects to
   * @param config - Optional terrain configuration
   * @param collectibleConfig - Optional collectible configuration
   * @param enemyConfig - Optional enemy configuration
   */
  constructor(
    engine: Engine,
    rootEntity: Entity,
    config?: Partial<TerrainConfig>,
    collectibleConfig?: Partial<CollectibleConfig>,
    enemyConfig?: Partial<EnemyConfig>
  ) {
    this._engine = engine;
    this._rootEntity = rootEntity;
    this._config = { ...DEFAULT_TERRAIN_CONFIG, ...config };
    this._collectibleConfig = { ...DEFAULT_COLLECTIBLE_CONFIG, ...collectibleConfig };
    this._enemyConfig = { ...DEFAULT_ENEMY_CONFIG, ...enemyConfig };

    this._groundMaterial = new UnlitMaterial(engine);
    this._groundMaterial.baseColor = new Color(0.3, 0.5, 0.2, 1);

    this._platformMaterial = new UnlitMaterial(engine);
    this._platformMaterial.baseColor = new Color(0.4, 0.3, 0.2, 1);

    this._coinMaterial = new UnlitMaterial(engine);
    this._coinMaterial.baseColor = new Color(1.0, 0.84, 0.0, 1);

    this._spikeMaterial = new UnlitMaterial(engine);
    this._spikeMaterial.baseColor = new Color(0.6, 0.1, 0.1, 1);
  }

  /**
   * Sets the callback for collision events.
   * @param callback - Function to call when collision occurs
   */
  public setCollisionCallback(callback: CollisionCallback): void {
    this._collisionCallback = callback;
  }

  /**
   * Updates the terrain configuration.
   * @param config - Partial configuration to merge
   */
  public setConfig(config: Partial<TerrainConfig>): void {
    this._config = { ...this._config, ...config };
  }

  /**
   * Gets the current terrain configuration.
   * @returns Copy of the current configuration
   */
  public getConfig(): TerrainConfig {
    return { ...this._config };
  }

  /**
   * Generates the initial terrain at game start.
   * Creates ground blocks from before the start position to ahead of it.
   */
  public generateInitialTerrain(): void {
    for (let x = -10; x < 20; x += this._config.blockWidth) {
      this._createGroundBlock(x);
    }
    this._lastBlockX = 20;
  }

  /**
   * Resets the terrain generator, destroying all generated objects.
   */
  public reset(): void {
    this._isGenerating = false;

    for (const block of this._blocks) {
      block.entity.destroy();
    }
    this._blocks = [];

    for (const collectable of this._collectables) {
      collectable.destroy();
    }
    this._collectables = [];

    for (const enemy of this._enemies) {
      enemy.destroy();
    }
    this._enemies = [];

    this._lastBlockX = 0;
  }

  /**
   * Starts continuous terrain generation.
   * Should be called when the game starts running.
   */
  public startGeneration(): void {
    this._isGenerating = true;
  }

  /**
   * Stops terrain generation.
   */
  public stopGeneration(): void {
    this._isGenerating = false;
  }

  /**
   * Updates terrain generation based on character position.
   * Should be called every frame during gameplay.
   * @param characterX - The character's current X position
   * @param characterY - The character's current Y position
   * @param characterRadius - The character's collision radius
   * @returns Object indicating if coin or enemy was hit
   */
  public update(
    characterX: number,
    characterY: number,
    characterRadius: number
  ): { hitCoin: boolean; hitEnemy: boolean } {
    const result = { hitCoin: false, hitEnemy: false };

    if (!this._isGenerating) return result;

    while (this._lastBlockX < characterX + this._config.generateDistance) {
      this._generateNextBlock();
    }

    this._removeOldBlocks(characterX);

    const collisionResult = this._checkCollisions(characterX, characterY, characterRadius);
    result.hitCoin = collisionResult.hitCoin;
    result.hitEnemy = collisionResult.hitEnemy;

    return result;
  }

  /**
   * Generates the next terrain block based on probability.
   */
  private _generateNextBlock(): void {
    const random = Math.random();

    if (random < this._config.groundProbability) {
      this._createGroundBlock(this._lastBlockX);

      if (Math.random() < this._config.coinSpawnChance) {
        this._createCoin(this._lastBlockX + this._config.blockWidth / 2, 2);
      }

      if (Math.random() < this._config.spikeSpawnChance) {
        this._createSpike(this._lastBlockX + this._config.blockWidth / 2);
      }
    } else if (random < this._config.groundProbability + this._config.platformProbability) {
      this._createPlatformBlock(this._lastBlockX);

      if (Math.random() < this._config.platformCoinChance) {
        const platformHeight = this._config.platformMinHeight + 
          Math.random() * (this._config.platformMaxHeight - this._config.platformMinHeight);
        this._createCoin(this._lastBlockX + this._config.blockWidth / 2, platformHeight + 1);
      }
    }

    this._lastBlockX += this._config.blockWidth;
  }

  /**
   * Creates a ground block at the specified position.
   * @param x - X position for the block's left edge
   */
  private _createGroundBlock(x: number): void {
    const entity = this._rootEntity.createChild("Ground");
    entity.transform.setPosition(x + this._config.blockWidth / 2, this._config.groundY, 0);

    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createCuboid(this._engine, this._config.blockWidth, 1, 2);
    meshRenderer.setMaterial(this._groundMaterial);

    this._blocks.push({
      entity,
      x,
      width: this._config.blockWidth,
      type: BlockType.Ground,
    });
  }

  /**
   * Creates a platform block at the specified position.
   * @param x - X position for the block's left edge
   */
  private _createPlatformBlock(x: number): void {
    const height = this._config.platformMinHeight + 
      Math.random() * (this._config.platformMaxHeight - this._config.platformMinHeight);

    const entity = this._rootEntity.createChild("Platform");
    entity.transform.setPosition(x + this._config.blockWidth / 2, height, 0);

    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createCuboid(this._engine, this._config.blockWidth, 0.5, 2);
    meshRenderer.setMaterial(this._platformMaterial);

    this._blocks.push({
      entity,
      x,
      width: this._config.blockWidth,
      type: BlockType.Platform,
    });
  }

  /**
   * Creates a coin at the specified position.
   * @param x - X position
   * @param y - Y position
   */
  private _createCoin(x: number, y: number): void {
    const entity = this._rootEntity.createChild("Coin");
    entity.transform.setPosition(x, y, 0);

    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createSphere(this._engine, this._collectibleConfig.coinRadius, 16);
    meshRenderer.setMaterial(this._coinMaterial);

    const coin = entity.addComponent(Coin);
    coin.setConfig({
      rotationSpeed: this._collectibleConfig.coinRotationSpeed,
      bobSpeed: this._collectibleConfig.coinBobSpeed,
      bobAmount: this._collectibleConfig.coinBobAmount,
    });

    this._collectables.push(entity);
  }

  /**
   * Creates a spike at the specified position.
   * @param x - X position
   */
  private _createSpike(x: number): void {
    const entity = this._rootEntity.createChild("Spike");
    entity.transform.setPosition(x, this._enemyConfig.spikeHeight, 0);

    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createCone(this._engine, this._enemyConfig.spikeRadius, 0.6, 8);
    meshRenderer.setMaterial(this._spikeMaterial);

    entity.addComponent(Spike);

    this._enemies.push(entity);
  }

  /**
   * Removes blocks and objects that are behind the character.
   * @param characterX - The character's current X position
   */
  private _removeOldBlocks(characterX: number): void {
    const removeThreshold = characterX - this._config.removeDistance;

    this._blocks = this._blocks.filter((block) => {
      if (block.x + block.width < removeThreshold) {
        block.entity.destroy();
        return false;
      }
      return true;
    });

    this._collectables = this._collectables.filter((entity) => {
      if (entity.transform.position.x < removeThreshold) {
        entity.destroy();
        return false;
      }
      return true;
    });

    this._enemies = this._enemies.filter((entity) => {
      if (entity.transform.position.x < removeThreshold) {
        entity.destroy();
        return false;
      }
      return true;
    });
  }

  /**
   * Checks for collisions between the character and collectibles/enemies.
   * @param charX - Character X position
   * @param charY - Character Y position
   * @param charRadius - Character collision radius
   * @returns Object indicating collision results
   */
  private _checkCollisions(
    charX: number,
    charY: number,
    charRadius: number
  ): { hitCoin: boolean; hitEnemy: boolean } {
    const result = { hitCoin: false, hitEnemy: false };

    for (const entity of this._collectables) {
      if (!entity.isActiveInHierarchy) continue;

      const coinPos = entity.transform.position;
      const distance = this._calculateDistance(charX, charY, coinPos.x, coinPos.y);

      if (distance < charRadius + this._collectibleConfig.coinRadius) {
        result.hitCoin = true;
        entity.isActive = false;
        this._collisionCallback?.("coin");
      }
    }

    for (const entity of this._enemies) {
      if (!entity.isActiveInHierarchy) continue;

      const enemyPos = entity.transform.position;
      const distance = this._calculateDistance(charX, charY, enemyPos.x, enemyPos.y);

      if (distance < charRadius + this._enemyConfig.spikeRadius) {
        result.hitEnemy = true;
        this._collisionCallback?.("enemy");
        break;
      }
    }

    return result;
  }

  /**
   * Calculates the distance between two 2D points.
   * @param x1 - First point X
   * @param y1 - First point Y
   * @param x2 - Second point X
   * @param y2 - Second point Y
   * @returns The distance between the points
   */
  private _calculateDistance(x1: number, y1: number, x2: number, y2: number): number {
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
  }
}
