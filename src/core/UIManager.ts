import { GameManager, GameState } from "./GameManager";

export class UIManager {
  private _gameManager: GameManager;
  
  private _loadingScreen: HTMLElement | null;
  private _startScreen: HTMLElement | null;
  private _pauseScreen: HTMLElement | null;
  private _endScreen: HTMLElement | null;
  private _hud: HTMLElement | null;
  
  private _scoreValue: HTMLElement | null;
  private _coinValue: HTMLElement | null;
  private _finalScore: HTMLElement | null;
  private _highScore: HTMLElement | null;
  private _finalCoins: HTMLElement | null;
  
  constructor(gameManager: GameManager) {
    this._gameManager = gameManager;
    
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
    
    this._setupEventListeners();
    this._setupGameCallbacks();
  }
  
  private _setupEventListeners(): void {
    const startBtn = document.getElementById("start-btn");
    const pauseBtn = document.getElementById("pause-btn");
    const resumeBtn = document.getElementById("resume-btn");
    const restartBtn = document.getElementById("restart-btn");
    const playAgainBtn = document.getElementById("play-again-btn");
    
    startBtn?.addEventListener("click", () => {
      this._gameManager.startGame();
    });
    
    pauseBtn?.addEventListener("click", () => {
      this._gameManager.pauseGame();
    });
    
    resumeBtn?.addEventListener("click", () => {
      this._gameManager.resumeGame();
    });
    
    restartBtn?.addEventListener("click", () => {
      this._gameManager.restartGame();
    });
    
    playAgainBtn?.addEventListener("click", () => {
      this._gameManager.restartGame();
    });
    
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (this._gameManager.state === GameState.Running) {
          this._gameManager.pauseGame();
        } else if (this._gameManager.state === GameState.Paused) {
          this._gameManager.resumeGame();
        }
      }
    });
  }
  
  private _setupGameCallbacks(): void {
    this._gameManager.onScoreChanged((score) => {
      this._updateScore(score);
    });
    
    this._gameManager.onCoinsChanged((coins) => {
      this._updateCoins(coins);
    });
  }
  
  private _updateScore(score: number): void {
    if (this._scoreValue) {
      this._scoreValue.textContent = score.toString();
    }
  }
  
  private _updateCoins(coins: number): void {
    if (this._coinValue) {
      this._coinValue.textContent = coins.toString();
    }
  }
  
  private _hideAllScreens(): void {
    this._loadingScreen?.classList.add("hidden");
    this._startScreen?.classList.add("hidden");
    this._pauseScreen?.classList.add("hidden");
    this._endScreen?.classList.add("hidden");
    this._hud?.classList.add("hidden");
  }
  
  public showLoadingScreen(): void {
    this._hideAllScreens();
    this._loadingScreen?.classList.remove("hidden");
  }
  
  public showStartScreen(): void {
    this._hideAllScreens();
    this._startScreen?.classList.remove("hidden");
  }
  
  public showInGameScreen(): void {
    this._hideAllScreens();
    this._hud?.classList.remove("hidden");
  }
  
  public showPauseScreen(): void {
    this._pauseScreen?.classList.remove("hidden");
  }
  
  public showEndScreen(): void {
    this._hideAllScreens();
    this._endScreen?.classList.remove("hidden");
    
    if (this._finalScore) {
      this._finalScore.textContent = this._gameManager.score.toString();
    }
    if (this._highScore) {
      this._highScore.textContent = this._gameManager.highScore.toString();
    }
    if (this._finalCoins) {
      this._finalCoins.textContent = this._gameManager.coins.toString();
    }
  }
}
