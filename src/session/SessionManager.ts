import { Entity, Camera } from "@galacean/engine";
import { GameInstance, GameState, GameStateType } from "../global";
import { InputManager } from "../input";
import { UIManager } from "../ui";
import { CameraController } from "../camera";
import { Character } from "../character";
import { TerrainGenerator } from "../terrain";
import { GameConfig, DEFAULT_GAME_CONFIG } from "../config";

/**
 * SessionManager manages the lifecycle of a single game session (one run).
 * It coordinates all per-session modules including character, camera, terrain,
 * input, and UI. It handles game state transitions and connects all systems.
 * 
 * Responsibilities:
 * - Initialize and coordinate per-session modules
 * - Handle game state transitions (start, pause, resume, end)
 * - Connect input to character
 * - Connect character events to game state
 * - Manage terrain generation lifecycle
 * - Update UI based on game state
 */
export class SessionManager {
  private _gameInstance: GameInstance;
  private _gameState: GameState;
  private _config: GameConfig;

  private _inputManager: InputManager | null = null;
  private _uiManager: UIManager | null = null;
  private _cameraController: CameraController | null = null;
  private _character: Character | null = null;
  private _terrainGenerator: TerrainGenerator | null = null;

  private _cameraEntity: Entity | null = null;
  private _characterEntity: Entity | null = null;

  private _isInitialized: boolean = false;
  private _unsubscribers: (() => void)[] = [];

  /**
   * Creates a new SessionManager.
   * @param gameInstance - The global GameInstance
   * @param config - Optional game configuration
   */
  constructor(gameInstance: GameInstance, config?: Partial<GameConfig>) {
    this._gameInstance = gameInstance;
    this._gameState = gameInstance.gameState!;
    this._config = { ...DEFAULT_GAME_CONFIG, ...config };
  }

  /**
   * Initializes all session modules.
   * Must be called before starting the game.
   */
  public initialize(): void {
    if (this._isInitialized) {
      console.warn("SessionManager is already initialized");
      return;
    }

    const engine = this._gameInstance.engine;
    const rootEntity = this._gameInstance.rootEntity;

    if (!engine || !rootEntity) {
      console.error("GameInstance not properly initialized");
      return;
    }

    this._inputManager = new InputManager();

    this._uiManager = new UIManager(this._config.ui);
    this._setupUICallbacks();

    this._cameraEntity = rootEntity.createChild("Camera");
    this._cameraEntity.transform.setPosition(0, this._config.camera.offsetY, this._config.camera.offsetZ);
    const camera = this._cameraEntity.addComponent(Camera);
    camera.isOrthographic = true;
    camera.orthographicSize = this._config.camera.orthographicSize;
    this._cameraController = this._cameraEntity.addComponent(CameraController);
    this._cameraController.setConfig(this._config.camera);

    this._characterEntity = rootEntity.createChild("Character");
    this._characterEntity.transform.setPosition(0, 2, 0);
    this._character = this._characterEntity.addComponent(Character);
    this._character.setInputManager(this._inputManager);
    this._character.setConfig(this._config.character);
    this._setupCharacterCallbacks();

    this._cameraController.setTarget(this._characterEntity);

    this._terrainGenerator = new TerrainGenerator(
      engine,
      rootEntity,
      this._config.terrain,
      this._config.collectible,
      this._config.enemy
    );
    this._setupTerrainCallbacks();

    this._setupGameStateCallbacks();

    this._terrainGenerator.generateInitialTerrain();

    this._gameState.setState(GameStateType.Start);
    this._uiManager.showStartScreen();

    this._isInitialized = true;
  }

  /**
   * Sets up UI button callbacks.
   */
  private _setupUICallbacks(): void {
    if (!this._uiManager) return;

    this._uiManager.setOnStartGame(() => this.startGame());
    this._uiManager.setOnPauseGame(() => this.pauseGame());
    this._uiManager.setOnResumeGame(() => this.resumeGame());
    this._uiManager.setOnRestartGame(() => this.restartGame());
  }

  /**
   * Sets up character event callbacks.
   */
  private _setupCharacterCallbacks(): void {
    if (!this._character) return;

    const unsubDeath = this._character.onDeath(() => {
      this.endGame();
    });
    this._unsubscribers.push(unsubDeath);

    const unsubCoin = this._character.onCoinCollect(() => {
      this._gameState.addCoins(this._config.collectible.coinValue);
    });
    this._unsubscribers.push(unsubCoin);

    this._character.setScoreUpdateCallback((x: number) => {
      this._gameState.updateScore(x);
    });
  }

  /**
   * Sets up terrain collision callbacks.
   */
  private _setupTerrainCallbacks(): void {
    if (!this._terrainGenerator || !this._character) return;

    this._terrainGenerator.setCollisionCallback((type) => {
      if (type === "coin") {
        this._character?.collectCoin();
      } else if (type === "enemy") {
        this._character?.hitEnemy();
      }
    });
  }

  /**
   * Sets up game state change callbacks.
   */
  private _setupGameStateCallbacks(): void {
    const unsubState = this._gameState.onStateChange((newState) => {
      this._uiManager?.setCurrentState(newState);
    });
    this._unsubscribers.push(unsubState);

    const unsubScore = this._gameState.onScoreChange((score) => {
      this._uiManager?.updateScore(score);
    });
    this._unsubscribers.push(unsubScore);

    const unsubCoins = this._gameState.onCoinsChange((coins) => {
      this._uiManager?.updateCoins(coins);
    });
    this._unsubscribers.push(unsubCoins);
  }

  /**
   * Starts a new game session.
   */
  public startGame(): void {
    if (this._gameState.state === GameStateType.Running) return;

    this._gameState.resetForNewGame();
    this._gameState.setState(GameStateType.Running);

    this._character?.reset();
    this._character?.setActive(true);

    this._terrainGenerator?.reset();
    this._terrainGenerator?.generateInitialTerrain();
    this._terrainGenerator?.startGeneration();

    this._cameraController?.reset();

    this._uiManager?.showInGameScreen();

    this._startUpdateLoop();
  }

  /**
   * Pauses the current game.
   */
  public pauseGame(): void {
    if (this._gameState.state !== GameStateType.Running) return;

    this._gameState.setState(GameStateType.Paused);
    this._character?.setActive(false);
    this._terrainGenerator?.stopGeneration();
    this._uiManager?.showPauseScreen();
  }

  /**
   * Resumes a paused game.
   */
  public resumeGame(): void {
    if (this._gameState.state !== GameStateType.Paused) return;

    this._gameState.setState(GameStateType.Running);
    this._character?.setActive(true);
    this._terrainGenerator?.startGeneration();
    this._uiManager?.hidePauseScreen();
    this._uiManager?.showInGameScreen();
  }

  /**
   * Ends the current game session.
   */
  public endGame(): void {
    if (this._gameState.state === GameStateType.Ended) return;

    this._gameState.finalizeRun();
    this._gameState.setState(GameStateType.Ended);

    this._character?.setActive(false);
    this._terrainGenerator?.stopGeneration();

    this._cameraController?.shake(0.5, 0.3);

    this._uiManager?.showEndScreen(
      this._gameState.score,
      this._gameState.highScore,
      this._gameState.coins
    );
  }

  /**
   * Restarts the game from the beginning.
   */
  public restartGame(): void {
    this._gameState.setState(GameStateType.Start);
    this.startGame();
  }

  /**
   * Starts the game update loop.
   */
  private _startUpdateLoop(): void {
    const engine = this._gameInstance.engine;
    if (!engine) return;

    engine.on("tick", this._onTick);
  }

  /**
   * Called every frame during gameplay.
   */
  private _onTick = (): void => {
    if (this._gameState.state !== GameStateType.Running) return;
    if (!this._character || !this._terrainGenerator) return;

    const charPos = this._character.position;
    const collisionResult = this._terrainGenerator.update(
      charPos.x,
      charPos.y,
      this._character.collisionRadius
    );

    if (collisionResult.hitEnemy && !this._character.isDead) {
      this._character.hitEnemy();
    }
  };

  /**
   * Gets the input manager.
   * @returns The InputManager instance
   */
  public get inputManager(): InputManager | null {
    return this._inputManager;
  }

  /**
   * Gets the UI manager.
   * @returns The UIManager instance
   */
  public get uiManager(): UIManager | null {
    return this._uiManager;
  }

  /**
   * Gets the camera controller.
   * @returns The CameraController instance
   */
  public get cameraController(): CameraController | null {
    return this._cameraController;
  }

  /**
   * Gets the character.
   * @returns The Character instance
   */
  public get character(): Character | null {
    return this._character;
  }

  /**
   * Gets the terrain generator.
   * @returns The TerrainGenerator instance
   */
  public get terrainGenerator(): TerrainGenerator | null {
    return this._terrainGenerator;
  }

  /**
   * Checks if the session is initialized.
   * @returns True if initialized
   */
  public get isInitialized(): boolean {
    return this._isInitialized;
  }

  /**
   * Destroys the session manager and all its modules.
   */
  public destroy(): void {
    const engine = this._gameInstance.engine;
    if (engine) {
      engine.off("tick", this._onTick);
    }

    for (const unsub of this._unsubscribers) {
      unsub();
    }
    this._unsubscribers = [];

    this._inputManager?.destroy();
    this._uiManager?.destroy();
    this._terrainGenerator?.reset();

    this._cameraEntity?.destroy();
    this._characterEntity?.destroy();

    this._inputManager = null;
    this._uiManager = null;
    this._cameraController = null;
    this._character = null;
    this._terrainGenerator = null;
    this._cameraEntity = null;
    this._characterEntity = null;

    this._isInitialized = false;
  }
}
