/**
 * Enum representing the possible states of the game.
 */
export enum GameStateType {
  /** Game is loading resources */
  Loading = "loading",
  /** Game is at the start screen */
  Start = "start",
  /** Game is actively running */
  Running = "running",
  /** Game is paused */
  Paused = "paused",
  /** Game has ended (player died) */
  Ended = "ended",
}

/**
 * Callback type for state change listeners.
 */
export type StateChangeCallback = (
  newState: GameStateType,
  oldState: GameStateType
) => void;

/**
 * Callback type for score change listeners.
 */
export type ScoreChangeCallback = (score: number) => void;

/**
 * Callback type for coin change listeners.
 */
export type CoinChangeCallback = (coins: number) => void;

/**
 * GameState manages all global game state including score, coins, high score,
 * and the current game state. It provides an event-driven architecture for
 * state changes using the observer pattern.
 * 
 * Features:
 * - Centralized state management
 * - Event-driven state change notifications
 * - Persistent storage for high scores and coins
 * - Score calculation based on player progress
 */
export class GameState {
  private _state: GameStateType = GameStateType.Loading;
  private _score: number = 0;
  private _highScore: number = 0;
  private _lastScore: number = 0;
  private _coins: number = 0;
  private _totalCoins: number = 0;

  private _stateChangeCallbacks: StateChangeCallback[] = [];
  private _scoreChangeCallbacks: ScoreChangeCallback[] = [];
  private _coinChangeCallbacks: CoinChangeCallback[] = [];

  constructor() {
    this._loadSavedData();
  }

  /**
   * Gets the current game state.
   * @returns The current GameStateType
   */
  public get state(): GameStateType {
    return this._state;
  }

  /**
   * Gets the current score for this run.
   * @returns The current score
   */
  public get score(): number {
    return this._score;
  }

  /**
   * Gets the all-time high score.
   * @returns The high score
   */
  public get highScore(): number {
    return this._highScore;
  }

  /**
   * Gets the score from the last completed run.
   * @returns The last score
   */
  public get lastScore(): number {
    return this._lastScore;
  }

  /**
   * Gets the coins collected in the current run.
   * @returns The current run's coin count
   */
  public get coins(): number {
    return this._coins;
  }

  /**
   * Gets the total coins collected across all runs.
   * @returns The total coin count
   */
  public get totalCoins(): number {
    return this._totalCoins;
  }

  /**
   * Checks if the game is currently running.
   * @returns True if the game state is Running
   */
  public get isRunning(): boolean {
    return this._state === GameStateType.Running;
  }

  /**
   * Checks if the game is paused.
   * @returns True if the game state is Paused
   */
  public get isPaused(): boolean {
    return this._state === GameStateType.Paused;
  }

  /**
   * Sets the game state and notifies all listeners.
   * @param newState - The new game state to set
   */
  public setState(newState: GameStateType): void {
    if (this._state === newState) return;

    const oldState = this._state;
    this._state = newState;

    for (const callback of this._stateChangeCallbacks) {
      callback(newState, oldState);
    }
  }

  /**
   * Updates the score based on the character's X position.
   * Score is calculated as position * 10, rounded down.
   * @param characterX - The character's X position in world units
   */
  public updateScore(characterX: number): void {
    if (this._state !== GameStateType.Running) return;

    const newScore = Math.max(0, Math.floor(characterX * 10));
    if (newScore > this._score) {
      this._score = newScore;
      this._notifyScoreChange();
    }
  }

  /**
   * Adds coins to the current run's count.
   * @param amount - Number of coins to add (default: 1)
   */
  public addCoins(amount: number = 1): void {
    this._coins += amount;
    this._notifyCoinsChange();
  }

  /**
   * Resets the state for a new game run.
   * Preserves high score and total coins.
   */
  public resetForNewGame(): void {
    this._score = 0;
    this._coins = 0;
    this._notifyScoreChange();
    this._notifyCoinsChange();
  }

  /**
   * Finalizes the current run, updating high score and total coins.
   * Should be called when the game ends.
   */
  public finalizeRun(): void {
    this._lastScore = this._score;
    
    if (this._score > this._highScore) {
      this._highScore = this._score;
    }
    
    this._totalCoins += this._coins;
    
    this._saveData();
  }

  /**
   * Registers a callback for state change events.
   * @param callback - Function to call when state changes
   * @returns Function to unregister the callback
   */
  public onStateChange(callback: StateChangeCallback): () => void {
    this._stateChangeCallbacks.push(callback);
    return () => {
      const index = this._stateChangeCallbacks.indexOf(callback);
      if (index !== -1) {
        this._stateChangeCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Registers a callback for score change events.
   * @param callback - Function to call when score changes
   * @returns Function to unregister the callback
   */
  public onScoreChange(callback: ScoreChangeCallback): () => void {
    this._scoreChangeCallbacks.push(callback);
    return () => {
      const index = this._scoreChangeCallbacks.indexOf(callback);
      if (index !== -1) {
        this._scoreChangeCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Registers a callback for coin change events.
   * @param callback - Function to call when coins change
   * @returns Function to unregister the callback
   */
  public onCoinsChange(callback: CoinChangeCallback): () => void {
    this._coinChangeCallbacks.push(callback);
    return () => {
      const index = this._coinChangeCallbacks.indexOf(callback);
      if (index !== -1) {
        this._coinChangeCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Notifies all score change listeners.
   */
  private _notifyScoreChange(): void {
    for (const callback of this._scoreChangeCallbacks) {
      callback(this._score);
    }
  }

  /**
   * Notifies all coin change listeners.
   */
  private _notifyCoinsChange(): void {
    for (const callback of this._coinChangeCallbacks) {
      callback(this._coins);
    }
  }

  /**
   * Loads saved game data from localStorage.
   */
  private _loadSavedData(): void {
    try {
      const savedHighScore = localStorage.getItem("redrunner_highScore");
      const savedLastScore = localStorage.getItem("redrunner_lastScore");
      const savedTotalCoins = localStorage.getItem("redrunner_totalCoins");

      if (savedHighScore) this._highScore = parseInt(savedHighScore, 10);
      if (savedLastScore) this._lastScore = parseInt(savedLastScore, 10);
      if (savedTotalCoins) this._totalCoins = parseInt(savedTotalCoins, 10);
    } catch (error) {
      console.warn("Failed to load saved game data:", error);
    }
  }

  /**
   * Saves game data to localStorage.
   */
  private _saveData(): void {
    try {
      localStorage.setItem("redrunner_highScore", this._highScore.toString());
      localStorage.setItem("redrunner_lastScore", this._lastScore.toString());
      localStorage.setItem("redrunner_totalCoins", this._totalCoins.toString());
    } catch (error) {
      console.warn("Failed to save game data:", error);
    }
  }
}
