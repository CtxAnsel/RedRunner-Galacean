/**
 * Main entry point for the RedRunner game.
 * This file initializes the GameInstance and SessionManager to start the game.
 */

import { GameInstance } from "./global";
import { SessionManager } from "./session";

/**
 * Main function that initializes and starts the game.
 * Sets up the Galacean engine, creates the game session, and begins the game loop.
 */
async function main(): Promise<void> {
  const canvas = document.getElementById("canvas") as HTMLCanvasElement;

  if (!canvas) {
    console.error("Canvas element not found");
    return;
  }

  try {
    const gameInstance = GameInstance.instance;
    await gameInstance.initialize(canvas);

    const sessionManager = new SessionManager(gameInstance);
    sessionManager.initialize();

    gameInstance.run();

    console.log("RedRunner game started successfully");
  } catch (error) {
    console.error("Failed to start game:", error);
  }
}

main().catch(console.error);
