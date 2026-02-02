import { GameStateType } from "../global";
import { UIConfig, DEFAULT_UI_CONFIG } from "../config";

/**
 * Callback type for UI button click events.
 */
export type UIButtonCallback = () => void;

/**
 * UIManager handles all HTML-based UI elements in the game.
 * It manages screen transitions, HUD updates, and button interactions.
 * 
 * Features:
 * - Screen management (loading, start, pause, end, HUD)
 * - Score and coin display updates
 * - Button event handling
 * - Keyboard shortcut support (Escape for pause)
 */
export class UIManager {
  private _config: UIConfig;

  private _loadingScreen: HTMLElement | null = null;
  private _startScreen: HTMLElement | null = null;
  private _pauseScreen: HTMLElement | null = null;
  private _endScreen: HTMLElement | null = null;
  private _hud: HTMLElement | null = null;

  private _scoreValue: HTMLElement | null = null;
  private _coinValue: HTMLElement | null = null;
  private _finalScore: HTMLElement | null = null;
  private _highScore: HTMLElement | null = null;
  private _finalCoins: HTMLElement | null = null;

  private _onStartGame: UIButtonCallback | null = null;
  private _onPauseGame: UIButtonCallback | null = null;
  private _onResumeGame: UIButtonCallback | null = null;
  private _onRestartGame: UIButtonCallback | null = null;

  private _boundKeyDown: (e: KeyboardEvent) => void;
  private _currentState: GameStateType = GameStateType.Loading;

  /**
   * Creates a new UIManager with optional configuration.
   * @param config - Partial UI configuration (uses defaults if not provided)
   */
  constructor(config?: Partial<UIConfig>) {
    this._config = { ...DEFAULT_UI_CONFIG, ...config };
    this._boundKeyDown = this._onKeyDown.bind(this);
    this._initializeElements();
    this._setupEventListeners();
  }

  /**
   * Initializes references to HTML elements.
   */
  private _initializeElements(): void {
    this._loadingScreen = document.getElementById("loading-screen");
    this._startScreen = document.getElementById("start-screen");
    this._pauseScreen = document.getElementById("pause-screen");
    this._endScreen = document.getElementById("end-screen");
    this._hud = document.getElementById("hud");

    this._scoreValue = document.getElementById("score-value");
    this._coinValue = document.getElementById("coin-value");
    this._finalScore = document.getElementById("final-score");
    this._highScore = document.getElementById("high-score");
    this._finalCoins = document.getElementById("final-coins");
  }

  /**
   * Sets up button click and keyboard event listeners.
   */
  private _setupEventListeners(): void {
    const startBtn = document.getElementById("start-btn");
    const pauseBtn = document.getElementById("pause-btn");
    const resumeBtn = document.getElementById("resume-btn");
    const restartBtn = document.getElementById("restart-btn");
    const playAgainBtn = document.getElementById("play-again-btn");

    startBtn?.addEventListener("click", () => {
      this._onStartGame?.();
    });

    pauseBtn?.addEventListener("click", () => {
      this._onPauseGame?.();
    });

    resumeBtn?.addEventListener("click", () => {
      this._onResumeGame?.();
    });

    restartBtn?.addEventListener("click", () => {
      this._onRestartGame?.();
    });

    playAgainBtn?.addEventListener("click", () => {
      this._onRestartGame?.();
    });

    document.addEventListener("keydown", this._boundKeyDown);
  }

  /**
   * Handles keyboard events for pause/resume.
   * @param event - The keyboard event
   */
  private _onKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      if (this._currentState === GameStateType.Running) {
        this._onPauseGame?.();
      } else if (this._currentState === GameStateType.Paused) {
        this._onResumeGame?.();
      }
    }
  }

  /**
   * Sets the callback for the start game button.
   * @param callback - Function to call when start is clicked
   */
  public setOnStartGame(callback: UIButtonCallback): void {
    this._onStartGame = callback;
  }

  /**
   * Sets the callback for the pause button.
   * @param callback - Function to call when pause is clicked
   */
  public setOnPauseGame(callback: UIButtonCallback): void {
    this._onPauseGame = callback;
  }

  /**
   * Sets the callback for the resume button.
   * @param callback - Function to call when resume is clicked
   */
  public setOnResumeGame(callback: UIButtonCallback): void {
    this._onResumeGame = callback;
  }

  /**
   * Sets the callback for the restart button.
   * @param callback - Function to call when restart is clicked
   */
  public setOnRestartGame(callback: UIButtonCallback): void {
    this._onRestartGame = callback;
  }

  /**
   * Updates the current game state for keyboard handling.
   * @param state - The current game state
   */
  public setCurrentState(state: GameStateType): void {
    this._currentState = state;
  }

  /**
   * Hides all UI screens.
   */
  private _hideAllScreens(): void {
    this._loadingScreen?.classList.add("hidden");
    this._startScreen?.classList.add("hidden");
    this._pauseScreen?.classList.add("hidden");
    this._endScreen?.classList.add("hidden");
    this._hud?.classList.add("hidden");
  }

  /**
   * Shows the loading screen.
   */
  public showLoadingScreen(): void {
    this._hideAllScreens();
    this._loadingScreen?.classList.remove("hidden");
  }

  /**
   * Shows the start screen.
   */
  public showStartScreen(): void {
    this._hideAllScreens();
    this._startScreen?.classList.remove("hidden");
  }

  /**
   * Shows the in-game HUD.
   */
  public showInGameScreen(): void {
    this._hideAllScreens();
    this._hud?.classList.remove("hidden");
  }

  /**
   * Shows the pause screen (overlays on HUD).
   */
  public showPauseScreen(): void {
    this._pauseScreen?.classList.remove("hidden");
  }

  /**
   * Hides the pause screen.
   */
  public hidePauseScreen(): void {
    this._pauseScreen?.classList.add("hidden");
  }

  /**
   * Shows the end screen with final stats.
   * @param score - The final score
   * @param highScore - The high score
   * @param coins - The coins collected
   */
  public showEndScreen(score: number, highScore: number, coins: number): void {
    this._hideAllScreens();
    this._endScreen?.classList.remove("hidden");

    if (this._finalScore) {
      this._finalScore.textContent = score.toString();
    }
    if (this._highScore) {
      this._highScore.textContent = highScore.toString();
    }
    if (this._finalCoins) {
      this._finalCoins.textContent = coins.toString();
    }
  }

  /**
   * Updates the score display in the HUD.
   * @param score - The current score
   */
  public updateScore(score: number): void {
    if (this._scoreValue) {
      this._scoreValue.textContent = score.toString();
    }
  }

  /**
   * Updates the coin display in the HUD.
   * @param coins - The current coin count
   */
  public updateCoins(coins: number): void {
    if (this._coinValue) {
      this._coinValue.textContent = coins.toString();
    }
  }

  /**
   * Gets the UI configuration.
   * @returns Copy of the current configuration
   */
  public getConfig(): UIConfig {
    return { ...this._config };
  }

  /**
   * Destroys the UI manager and removes event listeners.
   */
  public destroy(): void {
    document.removeEventListener("keydown", this._boundKeyDown);
    this._onStartGame = null;
    this._onPauseGame = null;
    this._onResumeGame = null;
    this._onRestartGame = null;
  }
}
