import {
  WebGLEngine,
  Camera,
} from "@galacean/engine";
import { LitePhysics } from "@galacean/engine-physics-lite";
import { GameManager } from "./core/GameManager";
import { UIManager } from "./core/UIManager";
import { TerrainGenerator } from "./systems/TerrainGenerator";
import { Character } from "./entities/Character";
import { CameraController } from "./systems/CameraController";

async function main() {
  const canvas = document.getElementById("canvas") as HTMLCanvasElement;
  
  const engine = await WebGLEngine.create({ canvas, physics: new LitePhysics() });
  engine.canvas.resizeByClientSize();
  
  const scene = engine.sceneManager.activeScene;
  const rootEntity = scene.createRootEntity("Root");
  
  scene.background.solidColor.set(0.4, 0.6, 0.9, 1);
  
  const cameraEntity = rootEntity.createChild("Camera");
  cameraEntity.transform.setPosition(0, 3, 15);
  const camera = cameraEntity.addComponent(Camera);
  camera.isOrthographic = true;
  camera.orthographicSize = 6;
  
  const cameraController = cameraEntity.addComponent(CameraController);
  
  const gameManager = new GameManager(engine, scene, rootEntity);
  const uiManager = new UIManager(gameManager);
  
  gameManager.setUIManager(uiManager);
  gameManager.setCameraController(cameraController);
  
  const terrainGenerator = new TerrainGenerator(engine, scene, rootEntity, gameManager);
  gameManager.setTerrainGenerator(terrainGenerator);
  
  const characterEntity = rootEntity.createChild("Character");
  characterEntity.transform.setPosition(0, 2, 0);
  const character = characterEntity.addComponent(Character);
  character.setGameManager(gameManager);
  gameManager.setCharacter(character);
  
  cameraController.setTarget(characterEntity);
  
  terrainGenerator.generateInitialTerrain();
  
  uiManager.showStartScreen();
  
  engine.run();
  
  window.addEventListener("resize", () => {
    engine.canvas.resizeByClientSize();
  });
}

main().catch(console.error);
