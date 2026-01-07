import {
  Engine,
  Scene,
  Entity,
  MeshRenderer,
  PrimitiveMesh,
  UnlitMaterial,
  Color,
  Vector3,
} from "@galacean/engine";
import type { GameManager } from "../core/GameManager";
import { GameState } from "../core/GameManager";
import { Coin } from "../entities/Coin";
import { Spike } from "../entities/Spike";

interface BlockData {
  entity: Entity;
  x: number;
  width: number;
  type: BlockType;
}

enum BlockType {
  Ground = "ground",
  Platform = "platform",
  Gap = "gap",
}

export class TerrainGenerator {
  private _engine: Engine;
  private _rootEntity: Entity;
  private _gameManager: GameManager;
  
  private _blocks: BlockData[] = [];
  private _collectables: Entity[] = [];
  private _enemies: Entity[] = [];
  
  private _lastBlockX: number = 0;
  private _generateDistance: number = 30;
  private _removeDistance: number = 15;
  
  private _groundMaterial: UnlitMaterial;
  private _platformMaterial: UnlitMaterial;
  private _coinMaterial: UnlitMaterial;
  private _spikeMaterial: UnlitMaterial;
  
  private _blockWidth: number = 4;
  private _groundY: number = -0.5;
  
  constructor(engine: Engine, _scene: Scene, rootEntity: Entity, gameManager: GameManager) {
    this._engine = engine;
    this._rootEntity = rootEntity;
    this._gameManager = gameManager;
    
    this._groundMaterial = new UnlitMaterial(engine);
    this._groundMaterial.baseColor = new Color(0.3, 0.5, 0.2, 1);
    
    this._platformMaterial = new UnlitMaterial(engine);
    this._platformMaterial.baseColor = new Color(0.4, 0.3, 0.2, 1);
    
    this._coinMaterial = new UnlitMaterial(engine);
    this._coinMaterial.baseColor = new Color(1.0, 0.84, 0.0, 1);
    
    this._spikeMaterial = new UnlitMaterial(engine);
    this._spikeMaterial.baseColor = new Color(0.6, 0.1, 0.1, 1);
    
    this._gameManager.onStateChanged((state) => {
      if (state === GameState.Running) {
        this._startGeneration();
      }
    });
  }
  
  public generateInitialTerrain(): void {
    for (let x = -10; x < 20; x += this._blockWidth) {
      this._createGroundBlock(x);
    }
    this._lastBlockX = 20;
  }
  
  public reset(): void {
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
  
  private _startGeneration(): void {
    this._engine.on("tick", this._onTick.bind(this));
  }
  
  private _onTick = (): void => {
    if (this._gameManager.state !== GameState.Running) return;
    
    const character = this._gameManager.character;
    if (!character) return;
    
    const characterX = character.position.x;
    
    while (this._lastBlockX < characterX + this._generateDistance) {
      this._generateNextBlock();
    }
    
    this._removeOldBlocks(characterX);
    this._checkCollisions(character);
  };
  
  private _generateNextBlock(): void {
    const random = Math.random();
    
    if (random < 0.7) {
      this._createGroundBlock(this._lastBlockX);
      
      if (Math.random() < 0.3) {
        this._createCoin(this._lastBlockX + this._blockWidth / 2, 2);
      }
      
      if (Math.random() < 0.15) {
        this._createSpike(this._lastBlockX + this._blockWidth / 2);
      }
    } else if (random < 0.85) {
      this._createPlatformBlock(this._lastBlockX);
      
      if (Math.random() < 0.4) {
        this._createCoin(this._lastBlockX + this._blockWidth / 2, 4);
      }
    } else {
      this._lastBlockX += this._blockWidth;
      return;
    }
    
    this._lastBlockX += this._blockWidth;
  }
  
  private _createGroundBlock(x: number): void {
    const entity = this._rootEntity.createChild("Ground");
    entity.transform.setPosition(x + this._blockWidth / 2, this._groundY, 0);
    
    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createCuboid(this._engine, this._blockWidth, 1, 2);
    meshRenderer.setMaterial(this._groundMaterial);
    
    this._blocks.push({
      entity,
      x,
      width: this._blockWidth,
      type: BlockType.Ground,
    });
  }
  
  private _createPlatformBlock(x: number): void {
    const height = 2 + Math.random() * 2;
    
    const entity = this._rootEntity.createChild("Platform");
    entity.transform.setPosition(x + this._blockWidth / 2, height, 0);
    
    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createCuboid(this._engine, this._blockWidth, 0.5, 2);
    meshRenderer.setMaterial(this._platformMaterial);
    
    this._blocks.push({
      entity,
      x,
      width: this._blockWidth,
      type: BlockType.Platform,
    });
  }
  
  private _createCoin(x: number, y: number): void {
    const entity = this._rootEntity.createChild("Coin");
    entity.transform.setPosition(x, y, 0);
    
    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createSphere(this._engine, 0.3, 16);
    meshRenderer.setMaterial(this._coinMaterial);
    
    entity.addComponent(Coin);
    
    this._collectables.push(entity);
  }
  
  private _createSpike(x: number): void {
    const entity = this._rootEntity.createChild("Spike");
    entity.transform.setPosition(x, 0.3, 0);
    
    const meshRenderer = entity.addComponent(MeshRenderer);
    meshRenderer.mesh = PrimitiveMesh.createCone(this._engine, 0.3, 0.6, 8);
    meshRenderer.setMaterial(this._spikeMaterial);
    
    entity.addComponent(Spike);
    
    this._enemies.push(entity);
  }
  
  private _removeOldBlocks(characterX: number): void {
    const removeThreshold = characterX - this._removeDistance;
    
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
  
  private _checkCollisions(character: { position: Vector3; collectCoin: () => void; hitEnemy: () => void; isDead: boolean }): void {
    if (character.isDead) return;
    
    const charPos = character.position;
    const charRadius = 0.5;
    
    for (const entity of this._collectables) {
      if (!entity.isActiveInHierarchy) continue;
      
      const coinPos = entity.transform.position;
      const distance = Math.sqrt(
        Math.pow(charPos.x - coinPos.x, 2) +
        Math.pow(charPos.y - coinPos.y, 2)
      );
      
      if (distance < charRadius + 0.3) {
        character.collectCoin();
        entity.isActive = false;
      }
    }
    
    for (const entity of this._enemies) {
      if (!entity.isActiveInHierarchy) continue;
      
      const enemyPos = entity.transform.position;
      const distance = Math.sqrt(
        Math.pow(charPos.x - enemyPos.x, 2) +
        Math.pow(charPos.y - enemyPos.y, 2)
      );
      
      if (distance < charRadius + 0.3) {
        character.hitEnemy();
        break;
      }
    }
  }
}
