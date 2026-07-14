import { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, KeyState } from '../types/game';
import { CANVAS_WIDTH, CANVAS_HEIGHT, WAVE_CONFIG } from '../utils/constants';
import { createPlayer, updatePlayer, playerAttack } from '../game/Player';
import { createAdou, updateAdou } from '../game/Adou';
import { updateEnemy, getTotalEnemiesInWave } from '../game/Enemy';
import { handlePlayerAttack, handleEnemyAttack, handleArrows, removeDeadEnemies } from '../game/Combat';
import { spawnEnemy, checkWaveComplete } from '../game/WaveManager';

export function useGame() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const player = createPlayer();
    const adou = createAdou(player.x, player.y);
    return {
      phase: 'start',
      currentWave: 0,
      killCount: 0,
      player,
      adou,
      enemies: [],
      arrows: [],
      startTime: 0,
      waveStartTime: 0,
      enemiesSpawned: 0,
      totalEnemiesInWave: getTotalEnemiesInWave(WAVE_CONFIG[0])
    };
  });

  const keysRef = useRef<KeyState>({
    up: false,
    down: false,
    left: false,
    right: false,
    attack: false,
    dash: false,
    block: false
  });

  const gameLoopRef = useRef<number>();
  const lastSpawnTimeRef = useRef<number>(0);

  const startGame = useCallback(() => {
    const player = createPlayer();
    const adou = createAdou(player.x, player.y);
    setGameState({
      phase: 'playing',
      currentWave: 0,
      killCount: 0,
      player,
      adou,
      enemies: [],
      arrows: [],
      startTime: Date.now(),
      waveStartTime: Date.now(),
      enemiesSpawned: 0,
      totalEnemiesInWave: getTotalEnemiesInWave(WAVE_CONFIG[0])
    });
  }, []);

  const restartGame = useCallback(() => {
    startGame();
  }, [startGame]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const keys = keysRef.current;

    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        keys.up = true;
        break;
      case 's':
      case 'arrowdown':
        keys.down = true;
        break;
      case 'a':
      case 'arrowleft':
        keys.left = true;
        break;
      case 'd':
      case 'arrowright':
        keys.right = true;
        break;
      case 'j':
      case ' ':
        keys.attack = true;
        break;
      case 'k':
      case 'shift':
        keys.dash = true;
        break;
      case 'l':
      case 'control':
        keys.block = true;
        break;
      case 'escape':
        if (gameState.phase === 'playing') {
          setGameState(prev => ({ ...prev, phase: 'paused' }));
        } else if (gameState.phase === 'paused') {
          setGameState(prev => ({ ...prev, phase: 'playing' }));
        }
        break;
    }
  }, [gameState.phase]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const keys = keysRef.current;

    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        keys.up = false;
        break;
      case 's':
      case 'arrowdown':
        keys.down = false;
        break;
      case 'a':
      case 'arrowleft':
        keys.left = false;
        break;
      case 'd':
      case 'arrowright':
        keys.right = false;
        break;
      case 'j':
      case ' ':
        keys.attack = false;
        break;
      case 'k':
      case 'shift':
        keys.dash = false;
        break;
      case 'l':
      case 'control':
        keys.block = false;
        break;
    }
  }, []);

  // 游戏主循环
  useEffect(() => {
    if (gameState.phase !== 'playing') {
      return;
    }

    const gameLoop = () => {
      const currentTime = Date.now();
      const keys = keysRef.current;

      setGameState(prevState => {
        let newState = { ...prevState };
        const player = { ...newState.player };
        const adou = { ...newState.adou };
        let enemies = newState.enemies.map(e => ({ ...e }));
        let arrows = newState.arrows.map(a => ({ ...a }));

        // 更新玩家
        updatePlayer(player, keys, CANVAS_WIDTH, CANVAS_HEIGHT, currentTime);

        // 玩家攻击
        if (keys.attack) {
          playerAttack(player, currentTime);
          enemies = handlePlayerAttack(player, enemies);
        }

        // 更新阿斗
        updateAdou(adou, player);

        // 更新敌军
        enemies.forEach(enemy => {
          updateEnemy(enemy, player, adou, currentTime);
        });

        // 处理敌军攻击
        const combatResult = handleEnemyAttack(enemies, player, adou, currentTime);
        arrows = [...arrows, ...combatResult.arrows];

        // 处理弓箭
        const arrowResult = handleArrows(arrows, combatResult.player, combatResult.adou);

        // 移除死亡敌军
        enemies = removeDeadEnemies(enemies);
        const previousEnemyCount = newState.enemies.length;
        const killedCount = previousEnemyCount - enemies.length;

        // 生成新敌军（每1.5秒生成一个）
        if (currentTime - lastSpawnTimeRef.current >= 1500) {
          newState = spawnEnemy(newState);
          lastSpawnTimeRef.current = currentTime;
        }

        // 检查波次完成
        newState = checkWaveComplete(newState);

        // 检查失败条件
        if (arrowResult.adou.health <= 0) {
          return {
            ...newState,
            player: arrowResult.player,
            adou: arrowResult.adou,
            enemies,
            arrows: arrowResult.arrows,
            killCount: newState.killCount + killedCount,
            phase: 'defeat'
          };
        }

        // 检查胜利条件
        if (newState.phase === 'victory') {
          return {
            ...newState,
            player: arrowResult.player,
            adou: arrowResult.adou,
            enemies,
            arrows: arrowResult.arrows,
            killCount: newState.killCount + killedCount
          };
        }

        return {
          ...newState,
          player: arrowResult.player,
          adou: arrowResult.adou,
          enemies,
          arrows: arrowResult.arrows,
          killCount: newState.killCount + killedCount
        };
      });

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameState.phase]);

  // 键盘事件监听
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  return {
    gameState,
    startGame,
    restartGame
  };
}