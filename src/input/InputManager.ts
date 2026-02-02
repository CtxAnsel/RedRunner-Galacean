/**
 * Enum representing input action types.
 */
export enum InputAction {
  MoveLeft = "moveLeft",
  MoveRight = "moveRight",
  Jump = "jump",
  Pause = "pause",
}

/**
 * Callback type for input action listeners.
 */
export type InputActionCallback = (action: InputAction, pressed: boolean) => void;

/**
 * Key binding configuration mapping actions to key codes.
 */
export interface KeyBindings {
  [InputAction.MoveLeft]: string[];
  [InputAction.MoveRight]: string[];
  [InputAction.Jump]: string[];
  [InputAction.Pause]: string[];
}

/**
 * Default key bindings for the game.
 */
const DEFAULT_KEY_BINDINGS: KeyBindings = {
  [InputAction.MoveLeft]: ["ArrowLeft", "KeyA"],
  [InputAction.MoveRight]: ["ArrowRight", "KeyD"],
  [InputAction.Jump]: ["Space", "ArrowUp", "KeyW"],
  [InputAction.Pause]: ["Escape"],
};

/**
 * InputManager handles all keyboard input for the game.
 * It provides an abstraction layer between raw keyboard events and game actions,
 * allowing for customizable key bindings and centralized input handling.
 * 
 * Features:
 * - Configurable key bindings
 * - Action-based input system
 * - Support for held keys (continuous input)
 * - Event-driven architecture with callbacks
 * - Enable/disable input processing
 */
export class InputManager {
  private _keyBindings: KeyBindings;
  private _pressedKeys: Set<string> = new Set();
  private _actionCallbacks: InputActionCallback[] = [];
  private _isEnabled: boolean = true;
  private _boundKeyDown: (e: KeyboardEvent) => void;
  private _boundKeyUp: (e: KeyboardEvent) => void;

  /**
   * Creates a new InputManager with optional custom key bindings.
   * @param keyBindings - Custom key bindings (uses defaults if not provided)
   */
  constructor(keyBindings?: Partial<KeyBindings>) {
    this._keyBindings = { ...DEFAULT_KEY_BINDINGS, ...keyBindings };
    
    this._boundKeyDown = this._onKeyDown.bind(this);
    this._boundKeyUp = this._onKeyUp.bind(this);
    
    this._setupEventListeners();
  }

  /**
   * Sets up keyboard event listeners.
   */
  private _setupEventListeners(): void {
    document.addEventListener("keydown", this._boundKeyDown);
    document.addEventListener("keyup", this._boundKeyUp);
  }

  /**
   * Handles keydown events.
   * @param event - The keyboard event
   */
  private _onKeyDown(event: KeyboardEvent): void {
    if (!this._isEnabled) return;
    
    const code = event.code;
    
    if (this._pressedKeys.has(code)) return;
    this._pressedKeys.add(code);
    
    const action = this._getActionForKey(code);
    if (action !== null) {
      event.preventDefault();
      this._notifyActionCallbacks(action, true);
    }
  }

  /**
   * Handles keyup events.
   * @param event - The keyboard event
   */
  private _onKeyUp(event: KeyboardEvent): void {
    const code = event.code;
    
    this._pressedKeys.delete(code);
    
    if (!this._isEnabled) return;
    
    const action = this._getActionForKey(code);
    if (action !== null) {
      this._notifyActionCallbacks(action, false);
    }
  }

  /**
   * Gets the action associated with a key code.
   * @param code - The keyboard code
   * @returns The InputAction or null if not bound
   */
  private _getActionForKey(code: string): InputAction | null {
    for (const [action, keys] of Object.entries(this._keyBindings)) {
      if (keys.includes(code)) {
        return action as InputAction;
      }
    }
    return null;
  }

  /**
   * Notifies all registered callbacks of an action.
   * @param action - The input action
   * @param pressed - Whether the key was pressed or released
   */
  private _notifyActionCallbacks(action: InputAction, pressed: boolean): void {
    for (const callback of this._actionCallbacks) {
      callback(action, pressed);
    }
  }

  /**
   * Registers a callback for input action events.
   * @param callback - Function to call when an action occurs
   * @returns Function to unregister the callback
   */
  public onAction(callback: InputActionCallback): () => void {
    this._actionCallbacks.push(callback);
    return () => {
      const index = this._actionCallbacks.indexOf(callback);
      if (index !== -1) {
        this._actionCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Checks if a specific action is currently active (key held down).
   * @param action - The action to check
   * @returns True if any key bound to the action is pressed
   */
  public isActionActive(action: InputAction): boolean {
    const keys = this._keyBindings[action];
    return keys.some((key) => this._pressedKeys.has(key));
  }

  /**
   * Gets the current horizontal movement direction.
   * @returns -1 for left, 1 for right, 0 for no movement
   */
  public getHorizontalAxis(): number {
    const left = this.isActionActive(InputAction.MoveLeft);
    const right = this.isActionActive(InputAction.MoveRight);
    
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  /**
   * Checks if the jump action is currently active.
   * @returns True if jump key is pressed
   */
  public isJumpPressed(): boolean {
    return this.isActionActive(InputAction.Jump);
  }

  /**
   * Enables input processing.
   */
  public enable(): void {
    this._isEnabled = true;
  }

  /**
   * Disables input processing.
   * Pressed keys are still tracked but actions are not triggered.
   */
  public disable(): void {
    this._isEnabled = false;
  }

  /**
   * Checks if input processing is enabled.
   * @returns True if enabled
   */
  public get isEnabled(): boolean {
    return this._isEnabled;
  }

  /**
   * Updates key bindings for a specific action.
   * @param action - The action to update
   * @param keys - Array of key codes to bind
   */
  public setKeyBinding(action: InputAction, keys: string[]): void {
    this._keyBindings[action] = keys;
  }

  /**
   * Gets the current key bindings.
   * @returns Copy of the current key bindings
   */
  public getKeyBindings(): KeyBindings {
    return { ...this._keyBindings };
  }

  /**
   * Resets all pressed keys.
   * Useful when focus is lost or game state changes.
   */
  public resetPressedKeys(): void {
    this._pressedKeys.clear();
  }

  /**
   * Destroys the input manager and removes event listeners.
   */
  public destroy(): void {
    document.removeEventListener("keydown", this._boundKeyDown);
    document.removeEventListener("keyup", this._boundKeyUp);
    this._actionCallbacks = [];
    this._pressedKeys.clear();
  }
}
