import { Engine, Texture2D, AssetType } from "@galacean/engine";

/**
 * Resource types that can be loaded and cached by the GameResourceManager.
 */
export enum ResourceType {
  Texture = "texture",
  Audio = "audio",
  JSON = "json",
  Sprite = "sprite",
}

/**
 * Configuration for a resource to be loaded.
 */
export interface ResourceConfig {
  /** Unique identifier for the resource */
  key: string;
  /** URL or path to the resource */
  url: string;
  /** Type of the resource */
  type: ResourceType;
}

/**
 * GameResourceManager handles unified resource loading, caching, and preloading.
 * It provides a centralized way to manage all game assets including textures,
 * audio files, JSON data, and sprites.
 * 
 * Features:
 * - Asynchronous resource loading with progress tracking
 * - Resource caching to avoid duplicate loads
 * - Batch preloading for loading screens
 * - Resource cleanup and memory management
 */
export class GameResourceManager {
  private _engine: Engine;
  private _textureCache: Map<string, Texture2D> = new Map();
  private _audioCache: Map<string, AudioBuffer> = new Map();
  private _jsonCache: Map<string, unknown> = new Map();
  private _loadingPromises: Map<string, Promise<unknown>> = new Map();
  private _audioContext: AudioContext | null = null;

  /**
   * Creates a new GameResourceManager instance.
   * @param engine - The Galacean engine instance for loading engine-specific resources
   */
  constructor(engine: Engine) {
    this._engine = engine;
    this._initAudioContext();
  }

  /**
   * Initializes the Web Audio API context for audio loading.
   */
  private _initAudioContext(): void {
    try {
      this._audioContext = new AudioContext();
    } catch (error) {
      console.warn("Failed to create AudioContext:", error);
    }
  }

  /**
   * Loads a texture from the given URL.
   * @param key - Unique identifier for caching
   * @param url - URL of the texture to load
   * @returns Promise resolving to the loaded Texture2D
   */
  public async loadTexture(key: string, url: string): Promise<Texture2D> {
    if (this._textureCache.has(key)) {
      return this._textureCache.get(key)!;
    }

    const existingPromise = this._loadingPromises.get(key);
    if (existingPromise) {
      return existingPromise as Promise<Texture2D>;
    }

    const loadPromise = this._engine.resourceManager
      .load<Texture2D>({ url, type: AssetType.Texture2D })
      .then((texture) => {
        this._textureCache.set(key, texture);
        this._loadingPromises.delete(key);
        return texture;
      }) as Promise<Texture2D>;

    this._loadingPromises.set(key, loadPromise as Promise<unknown>);
    return loadPromise;
  }

  /**
   * Loads an audio file from the given URL.
   * @param key - Unique identifier for caching
   * @param url - URL of the audio file to load
   * @returns Promise resolving to the decoded AudioBuffer
   */
  public async loadAudio(key: string, url: string): Promise<AudioBuffer | null> {
    if (this._audioCache.has(key)) {
      return this._audioCache.get(key)!;
    }

    if (!this._audioContext) {
      console.warn("AudioContext not available");
      return null;
    }

    const existingPromise = this._loadingPromises.get(key);
    if (existingPromise) {
      return existingPromise as Promise<AudioBuffer>;
    }

    const loadPromise = fetch(url)
      .then((response) => response.arrayBuffer())
      .then((arrayBuffer) => this._audioContext!.decodeAudioData(arrayBuffer))
      .then((audioBuffer) => {
        this._audioCache.set(key, audioBuffer);
        this._loadingPromises.delete(key);
        return audioBuffer;
      })
      .catch((error) => {
        console.error(`Failed to load audio ${key}:`, error);
        this._loadingPromises.delete(key);
        return null;
      });

    this._loadingPromises.set(key, loadPromise);
    return loadPromise;
  }

  /**
   * Loads a JSON file from the given URL.
   * @param key - Unique identifier for caching
   * @param url - URL of the JSON file to load
   * @returns Promise resolving to the parsed JSON data
   */
  public async loadJSON<T = unknown>(key: string, url: string): Promise<T | null> {
    if (this._jsonCache.has(key)) {
      return this._jsonCache.get(key) as T;
    }

    const existingPromise = this._loadingPromises.get(key);
    if (existingPromise) {
      return existingPromise as Promise<T>;
    }

    const loadPromise = fetch(url)
      .then((response) => response.json())
      .then((data) => {
        this._jsonCache.set(key, data);
        this._loadingPromises.delete(key);
        return data as T;
      })
      .catch((error) => {
        console.error(`Failed to load JSON ${key}:`, error);
        this._loadingPromises.delete(key);
        return null;
      });

    this._loadingPromises.set(key, loadPromise);
    return loadPromise;
  }

  /**
   * Preloads multiple resources with progress tracking.
   * @param resources - Array of resource configurations to load
   * @param onProgress - Optional callback for progress updates (0-1)
   * @returns Promise that resolves when all resources are loaded
   */
  public async preload(
    resources: ResourceConfig[],
    onProgress?: (progress: number) => void
  ): Promise<void> {
    let loaded = 0;
    const total = resources.length;

    const loadPromises = resources.map(async (resource) => {
      try {
        switch (resource.type) {
          case ResourceType.Texture:
            await this.loadTexture(resource.key, resource.url);
            break;
          case ResourceType.Audio:
            await this.loadAudio(resource.key, resource.url);
            break;
          case ResourceType.JSON:
            await this.loadJSON(resource.key, resource.url);
            break;
        }
      } catch (error) {
        console.error(`Failed to preload resource ${resource.key}:`, error);
      }

      loaded++;
      if (onProgress) {
        onProgress(loaded / total);
      }
    });

    await Promise.all(loadPromises);
  }

  /**
   * Gets a cached texture by key.
   * @param key - The resource key
   * @returns The cached Texture2D or undefined if not found
   */
  public getTexture(key: string): Texture2D | undefined {
    return this._textureCache.get(key);
  }

  /**
   * Gets a cached audio buffer by key.
   * @param key - The resource key
   * @returns The cached AudioBuffer or undefined if not found
   */
  public getAudio(key: string): AudioBuffer | undefined {
    return this._audioCache.get(key);
  }

  /**
   * Gets cached JSON data by key.
   * @param key - The resource key
   * @returns The cached JSON data or undefined if not found
   */
  public getJSON<T = unknown>(key: string): T | undefined {
    return this._jsonCache.get(key) as T | undefined;
  }

  /**
   * Checks if a resource is cached.
   * @param key - The resource key to check
   * @returns True if the resource is cached
   */
  public has(key: string): boolean {
    return (
      this._textureCache.has(key) ||
      this._audioCache.has(key) ||
      this._jsonCache.has(key)
    );
  }

  /**
   * Removes a specific resource from the cache.
   * @param key - The resource key to remove
   */
  public unload(key: string): void {
    this._textureCache.delete(key);
    this._audioCache.delete(key);
    this._jsonCache.delete(key);
  }

  /**
   * Clears all cached resources.
   */
  public clearCache(): void {
    this._textureCache.clear();
    this._audioCache.clear();
    this._jsonCache.clear();
    this._loadingPromises.clear();
  }

  /**
   * Destroys the resource manager and releases all resources.
   */
  public destroy(): void {
    this.clearCache();
    if (this._audioContext) {
      this._audioContext.close();
      this._audioContext = null;
    }
  }
}
