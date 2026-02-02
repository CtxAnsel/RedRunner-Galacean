import { Engine, Scene, Entity, WebGLEngine } from "@galacean/engine";
import { LitePhysics } from "@galacean/engine-physics-lite";
import { GameResourceManager } from "./GameResourceManager";
import { AudioManager } from "./AudioManager";
import { GameState } from "./GameState";

/**
 * GameInstance is the global entry point and lifecycle manager for the entire game.
 * It manages the Galacean engine instance, scene, audio system, and resource loading.
 * This class follows the singleton pattern to ensure only one instance exists.
 * 
 * Responsibilities:
 * - Initialize and manage the Galacean WebGL engine
 * - Manage the active scene and root entity
 * - Coordinate global lifecycle objects (engine, audio, resources)
 * - Provide access to global managers (ResourceManager, AudioManager)
 * - Handle engine-level events and cleanup
 */
export class GameInstance {
  private static _instance: GameInstance | null = null;

  private _engine: Engine | null = null;
  private _scene: Scene | null = null;
  private _rootEntity: Entity | null = null;
  private _resourceManager: GameResourceManager | null = null;
  private _audioManager: AudioManager | null = null;
  private _gameState: GameState | null = null;
  private _isInitialized: boolean = false;

  private constructor() {}

  /**
   * Gets the singleton instance of GameInstance.
   * @returns The singleton GameInstance
   */
  public static get instance(): GameInstance {
    if (!GameInstance._instance) {
      GameInstance._instance = new GameInstance();
    }
    return GameInstance._instance;
  }

  /**
   * Gets the Galacean engine instance.
   * @returns The WebGL engine or null if not initialized
   */
  public get engine(): Engine | null {
    return this._engine;
  }

  /**
   * Gets the active scene.
   * @returns The current scene or null if not initialized
   */
  public get scene(): Scene | null {
    return this._scene;
  }

  /**
   * Gets the root entity of the scene.
   * @returns The root entity or null if not initialized
   */
  public get rootEntity(): Entity | null {
    return this._rootEntity;
  }

  /**
   * Gets the resource manager for loading and caching assets.
   * @returns The GameResourceManager instance or null if not initialized
   */
  public get resourceManager(): GameResourceManager | null {
    return this._resourceManager;
  }

  /**
   * Gets the audio manager for playing sounds and music.
   * @returns The AudioManager instance or null if not initialized
   */
  public get audioManager(): AudioManager | null {
    return this._audioManager;
  }

  /**
   * Gets the global game state manager.
   * @returns The GameState instance or null if not initialized
   */
  public get gameState(): GameState | null {
    return this._gameState;
  }

  /**
   * Checks if the game instance has been initialized.
   * @returns True if initialized, false otherwise
   */
  public get isInitialized(): boolean {
    return this._isInitialized;
  }

  /**
   * Initializes the game instance with the given canvas element.
   * This method sets up the Galacean engine, creates the scene, and initializes all global managers.
   * @param canvas - The HTML canvas element to render to
   * @returns Promise that resolves when initialization is complete
   * @throws Error if initialization fails
   */
  public async initialize(canvas: HTMLCanvasElement): Promise<void> {
    if (this._isInitialized) {
      console.warn("GameInstance is already initialized");
      return;
    }

    try {
      this._engine = await WebGLEngine.create({ 
        canvas, 
        physics: new LitePhysics() 
      });
      (this._engine.canvas as unknown as { resizeByClientSize: () => void }).resizeByClientSize();

      this._scene = this._engine.sceneManager.activeScene;
      this._rootEntity = this._scene.createRootEntity("Root");

      this._scene.background.solidColor.set(0.4, 0.6, 0.9, 1);

      this._resourceManager = new GameResourceManager(this._engine);
      this._audioManager = new AudioManager();
      this._gameState = new GameState();

      window.addEventListener("resize", this._onResize);

      this._isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize GameInstance:", error);
      throw error;
    }
  }

  /**
   * Starts the game engine's main loop.
   * Must be called after initialization to begin rendering and updates.
   */
  public run(): void {
    if (!this._engine) {
      console.error("Cannot run: Engine not initialized");
      return;
    }
    this._engine.run();
  }

  /**
   * Pauses the game engine's main loop.
   */
  public pause(): void {
    if (!this._engine) return;
    this._engine.pause();
  }

  /**
   * Resumes the game engine's main loop after being paused.
   */
  public resume(): void {
    if (!this._engine) return;
    this._engine.resume();
  }

  /**
   * Destroys the game instance and releases all resources.
   * Call this when the game is being unloaded.
   */
  public destroy(): void {
    window.removeEventListener("resize", this._onResize);

    if (this._audioManager) {
      this._audioManager.destroy();
      this._audioManager = null;
    }

    if (this._resourceManager) {
      this._resourceManager.destroy();
      this._resourceManager = null;
    }

    if (this._engine) {
      this._engine.destroy();
      this._engine = null;
    }

    this._scene = null;
    this._rootEntity = null;
    this._gameState = null;
    this._isInitialized = false;

    GameInstance._instance = null;
  }

  /**
   * Handles window resize events to update canvas size.
   */
  private _onResize = (): void => {
    if (this._engine) {
      (this._engine.canvas as unknown as { resizeByClientSize: () => void }).resizeByClientSize();
    }
  };
}
