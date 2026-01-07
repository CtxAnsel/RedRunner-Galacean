import { Engine, Scene, Entity } from "@galacean/engine";
import type { UIManager } from "./UIManager";
import type { TerrainGenerator } from "../systems/TerrainGenerator";
import type { Character } from "../entities/Character";
import type { CameraController } from "../systems/CameraController";

export enum GameState {
  Loading = "loading",
  Start = "start",
  Running = "running",
  Paused = "paused",
  Ended = "ended",
}

export class GameManager {
  private static _instance: GameManager | null = null;
  
  public readonly engine: Engine;
  public readonly scene: Scene;
  public readonly rootEntity: Entity;
  
  private _state: GameState = GameState.Loading;
  private _score: number = 0;
  private _highScore: number = 0;
  private _coins: number = 0;
  private _lastScore: number = 0;
  
  private _uiManager: UIManager | null = null;
  private _terrainGenerator: TerrainGenerator | null = null;
  private _character: Character | null = null;
  private _cameraController: CameraController | null = null;
  
  private _onScoreChanged: ((score: number) => void)[] = [];
  private _onCoinsChanged: ((coins: number) => void)[] = [];
  private _onStateChanged: ((state: GameState) => void)[] = [];
  
  constructor(engine: Engine, scene: Scene, rootEntity: Entity) {
    this.engine = engine;
    this.scene = scene;
    this.rootEntity = rootEntity;
    
    this._loadSavedData();
    
    GameManager._instance = this;
  }
  
  public static get instance(): GameManager | null {
    return GameManager._instance;
  }
  
  public get state(): GameState {
    return this._state;
  }
  
  public get score(): number {
    return this._score;
  }
  
  public get highScore(): number {
    return this._highScore;
  }
  
  public get coins(): number {
    return this._coins;
  }
  
  public get lastScore(): number {
    return this._lastScore;
  }
  
  public get character(): Character | null {
    return this._character;
  }
  
  public setUIManager(uiManager: UIManager): void {
    this._uiManager = uiManager;
  }
  
  public setTerrainGenerator(terrainGenerator: TerrainGenerator): void {
    this._terrainGenerator = terrainGenerator;
  }
  
  public setCharacter(character: Character): void {
    this._character = character;
  }
  
  public setCameraController(cameraController: CameraController): void {
    this._cameraController = cameraController;
  }
  
  public startGame(): void {
    if (this._state === GameState.Running) return;
    
    this._state = GameState.Running;
    this._score = 0;
    this._coins = 0;
    
    this._notifyScoreChanged();
    this._notifyCoinsChanged();
    this._notifyStateChanged();
    
    if (this._character) {
      this._character.reset();
      this._character.setActive(true);
    }
    
    if (this._terrainGenerator) {
      this._terrainGenerator.reset();
      this._terrainGenerator.generateInitialTerrain();
    }
    
    if (this._cameraController) {
      this._cameraController.reset();
    }
    
    this._uiManager?.showInGameScreen();
  }
  
  public pauseGame(): void {
    if (this._state !== GameState.Running) return;
    
    this._state = GameState.Paused;
    this._notifyStateChanged();
    
    if (this._character) {
      this._character.setActive(false);
    }
    
    this._uiManager?.showPauseScreen();
  }
  
  public resumeGame(): void {
    if (this._state !== GameState.Paused) return;
    
    this._state = GameState.Running;
    this._notifyStateChanged();
    
    if (this._character) {
      this._character.setActive(true);
    }
    
    this._uiManager?.showInGameScreen();
  }
  
  public endGame(): void {
    if (this._state === GameState.Ended) return;
    
    this._state = GameState.Ended;
    this._lastScore = this._score;
    
    if (this._score > this._highScore) {
      this._highScore = this._score;
    }
    
    this._saveData();
    this._notifyStateChanged();
    
    if (this._character) {
      this._character.setActive(false);
    }
    
    this._uiManager?.showEndScreen();
  }
  
  public restartGame(): void {
    this._state = GameState.Start;
    this.startGame();
  }
  
  public updateScore(characterX: number): void {
    if (this._state !== GameState.Running) return;
    
    const newScore = Math.max(0, Math.floor(characterX * 10));
    if (newScore > this._score) {
      this._score = newScore;
      this._notifyScoreChanged();
    }
  }
  
  public addCoin(amount: number = 1): void {
    this._coins += amount;
    this._notifyCoinsChanged();
  }
  
  public onScoreChanged(callback: (score: number) => void): void {
    this._onScoreChanged.push(callback);
  }
  
  public onCoinsChanged(callback: (coins: number) => void): void {
    this._onCoinsChanged.push(callback);
  }
  
  public onStateChanged(callback: (state: GameState) => void): void {
    this._onStateChanged.push(callback);
  }
  
  private _notifyScoreChanged(): void {
    for (const callback of this._onScoreChanged) {
      callback(this._score);
    }
  }
  
  private _notifyCoinsChanged(): void {
    for (const callback of this._onCoinsChanged) {
      callback(this._coins);
    }
  }
  
  private _notifyStateChanged(): void {
    for (const callback of this._onStateChanged) {
      callback(this._state);
    }
  }
  
  private _loadSavedData(): void {
    try {
      const savedHighScore = localStorage.getItem("redrunner_highScore");
      const savedLastScore = localStorage.getItem("redrunner_lastScore");
      const savedCoins = localStorage.getItem("redrunner_coins");
      
      if (savedHighScore) this._highScore = parseInt(savedHighScore, 10);
      if (savedLastScore) this._lastScore = parseInt(savedLastScore, 10);
      if (savedCoins) this._coins = parseInt(savedCoins, 10);
    } catch (e) {
      console.warn("Failed to load saved data:", e);
    }
  }
  
  private _saveData(): void {
    try {
      localStorage.setItem("redrunner_highScore", this._highScore.toString());
      localStorage.setItem("redrunner_lastScore", this._lastScore.toString());
      localStorage.setItem("redrunner_coins", this._coins.toString());
    } catch (e) {
      console.warn("Failed to save data:", e);
    }
  }
}
