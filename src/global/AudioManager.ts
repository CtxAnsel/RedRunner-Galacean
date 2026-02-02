/**
 * AudioManager handles all audio playback in the game including background music and sound effects.
 * It uses the Web Audio API for precise control over audio playback.
 * 
 * Features:
 * - Background music with loop support
 * - Sound effects with volume control
 * - Global mute/unmute functionality
 * - Multiple simultaneous sound effects
 */
export class AudioManager {
  private _audioContext: AudioContext | null = null;
  private _masterGainNode: GainNode | null = null;
  private _musicGainNode: GainNode | null = null;
  private _sfxGainNode: GainNode | null = null;
  private _currentMusic: AudioBufferSourceNode | null = null;
  private _isMuted: boolean = false;
  private _masterVolume: number = 1.0;
  private _musicVolume: number = 0.5;
  private _sfxVolume: number = 1.0;

  constructor() {
    this._initAudioContext();
    this._loadMuteState();
  }

  /**
   * Initializes the Web Audio API context and gain nodes.
   */
  private _initAudioContext(): void {
    try {
      this._audioContext = new AudioContext();
      
      this._masterGainNode = this._audioContext.createGain();
      this._masterGainNode.connect(this._audioContext.destination);
      
      this._musicGainNode = this._audioContext.createGain();
      this._musicGainNode.connect(this._masterGainNode);
      this._musicGainNode.gain.value = this._musicVolume;
      
      this._sfxGainNode = this._audioContext.createGain();
      this._sfxGainNode.connect(this._masterGainNode);
      this._sfxGainNode.gain.value = this._sfxVolume;
    } catch (error) {
      console.warn("Failed to create AudioContext:", error);
    }
  }

  /**
   * Loads the mute state from localStorage.
   */
  private _loadMuteState(): void {
    try {
      const savedMute = localStorage.getItem("redrunner_audioMuted");
      if (savedMute !== null) {
        this._isMuted = savedMute === "true";
        this._applyMuteState();
      }
    } catch (error) {
      console.warn("Failed to load mute state:", error);
    }
  }

  /**
   * Saves the mute state to localStorage.
   */
  private _saveMuteState(): void {
    try {
      localStorage.setItem("redrunner_audioMuted", this._isMuted.toString());
    } catch (error) {
      console.warn("Failed to save mute state:", error);
    }
  }

  /**
   * Applies the current mute state to the master gain node.
   */
  private _applyMuteState(): void {
    if (this._masterGainNode) {
      this._masterGainNode.gain.value = this._isMuted ? 0 : this._masterVolume;
    }
  }

  /**
   * Resumes the audio context if it's suspended (required for autoplay policies).
   */
  public async resumeContext(): Promise<void> {
    if (this._audioContext && this._audioContext.state === "suspended") {
      await this._audioContext.resume();
    }
  }

  /**
   * Plays background music from an AudioBuffer.
   * @param buffer - The AudioBuffer containing the music
   * @param loop - Whether to loop the music (default: true)
   */
  public playMusic(buffer: AudioBuffer, loop: boolean = true): void {
    if (!this._audioContext || !this._musicGainNode) return;

    this.stopMusic();

    this._currentMusic = this._audioContext.createBufferSource();
    this._currentMusic.buffer = buffer;
    this._currentMusic.loop = loop;
    this._currentMusic.connect(this._musicGainNode);
    this._currentMusic.start();
  }

  /**
   * Stops the currently playing background music.
   */
  public stopMusic(): void {
    if (this._currentMusic) {
      try {
        this._currentMusic.stop();
      } catch (error) {
        // Ignore errors if already stopped
      }
      this._currentMusic.disconnect();
      this._currentMusic = null;
    }
  }

  /**
   * Plays a sound effect from an AudioBuffer.
   * @param buffer - The AudioBuffer containing the sound effect
   * @param volume - Volume multiplier for this sound (0-1, default: 1)
   */
  public playSFX(buffer: AudioBuffer, volume: number = 1.0): void {
    if (!this._audioContext || !this._sfxGainNode) return;

    const source = this._audioContext.createBufferSource();
    source.buffer = buffer;

    const gainNode = this._audioContext.createGain();
    gainNode.gain.value = volume;
    gainNode.connect(this._sfxGainNode);

    source.connect(gainNode);
    source.start();

    source.onended = () => {
      source.disconnect();
      gainNode.disconnect();
    };
  }

  /**
   * Sets the master volume for all audio.
   * @param volume - Volume level (0-1)
   */
  public setMasterVolume(volume: number): void {
    this._masterVolume = Math.max(0, Math.min(1, volume));
    if (!this._isMuted) {
      this._applyMuteState();
    }
  }

  /**
   * Sets the volume for background music.
   * @param volume - Volume level (0-1)
   */
  public setMusicVolume(volume: number): void {
    this._musicVolume = Math.max(0, Math.min(1, volume));
    if (this._musicGainNode) {
      this._musicGainNode.gain.value = this._musicVolume;
    }
  }

  /**
   * Sets the volume for sound effects.
   * @param volume - Volume level (0-1)
   */
  public setSFXVolume(volume: number): void {
    this._sfxVolume = Math.max(0, Math.min(1, volume));
    if (this._sfxGainNode) {
      this._sfxGainNode.gain.value = this._sfxVolume;
    }
  }

  /**
   * Gets the current mute state.
   * @returns True if audio is muted
   */
  public get isMuted(): boolean {
    return this._isMuted;
  }

  /**
   * Mutes all audio.
   */
  public mute(): void {
    this._isMuted = true;
    this._applyMuteState();
    this._saveMuteState();
  }

  /**
   * Unmutes all audio.
   */
  public unmute(): void {
    this._isMuted = false;
    this._applyMuteState();
    this._saveMuteState();
  }

  /**
   * Toggles the mute state.
   * @returns The new mute state
   */
  public toggleMute(): boolean {
    if (this._isMuted) {
      this.unmute();
    } else {
      this.mute();
    }
    return this._isMuted;
  }

  /**
   * Destroys the audio manager and releases all resources.
   */
  public destroy(): void {
    this.stopMusic();
    if (this._audioContext) {
      this._audioContext.close();
      this._audioContext = null;
    }
    this._masterGainNode = null;
    this._musicGainNode = null;
    this._sfxGainNode = null;
  }
}
