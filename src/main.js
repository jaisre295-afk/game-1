import { GAME_STATES } from './config/constants.js';
import { EventBus } from './core/EventBus.js';
import { GameEngine } from './core/GameEngine.js';
import { InputManager } from './core/InputManager.js';
import { StateMachine } from './core/StateMachine.js';
import { TempleBackdrop } from './graphics/TempleBackdrop.js';
import { GameScene } from './scenes/GameScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { UIManager } from './ui/UIManager.js';

/**
 * Bootstrap Ceramic Aperture once the DOM is ready.
 */
function initGame() {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    throw new Error('Missing #game-canvas element.');
  }

  const eventBus = new EventBus();
  const input = new InputManager(canvas);
  const stateMachine = new StateMachine(eventBus);
  const backdrop = new TempleBackdrop(40);

  const menuScene = new MenuScene(backdrop);
  const gameScene = new GameScene({ backdrop, input, eventBus, stateMachine });

  // Register game states
  stateMachine.register(GAME_STATES.MENU, menuScene);
  stateMachine.register(GAME_STATES.PLAYING, gameScene);
  stateMachine.register(GAME_STATES.PAUSED, {
    update() {
      if (input.wasPressed('Escape')) {
        stateMachine.transition(GAME_STATES.PLAYING);
      }
    },
    render(ctx, viewport) {
      gameScene.render(ctx, viewport);
    },
    onResize(viewport) {
      gameScene.onResize(viewport);
    },
  });
  stateMachine.register(GAME_STATES.LEVEL_COMPLETE, {
    render(ctx, viewport) {
      gameScene.render(ctx, viewport);
    },
    onResize(viewport) {
      gameScene.onResize(viewport);
    },
  });

  // Wire UI overlays & HUD
  new UIManager({ eventBus, stateMachine, progress: gameScene.progress });

  // Start in Main Menu and launch engine loop
  stateMachine.transition(GAME_STATES.MENU);
  const engine = new GameEngine({ canvas, stateMachine, input });
  engine.start();
}

window.addEventListener('DOMContentLoaded', initGame);
