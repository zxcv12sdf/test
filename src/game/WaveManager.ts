import { GameState, EnemyType } from '../types/game';
import { WAVE_CONFIG } from '../utils/constants';
import { createEnemy, getTotalEnemiesInWave } from './Enemy';

export function spawnEnemy(state: GameState): GameState {
  if (state.currentWave >= WAVE_CONFIG.length) {
    // 所有波次完成，玩家胜利
    return {
      ...state,
      phase: 'victory'
    };
  }

  const waveConfig = WAVE_CONFIG[state.currentWave];
  const totalEnemies = getTotalEnemiesInWave(waveConfig);

  if (state.enemiesSpawned >= totalEnemies) {
    return state;
  }

  // 根据已生成的敌军数量决定生成类型
  const spawnedInfantry = state.enemies.filter(e => e.type === 'infantry').length;
  const spawnedCavalry = state.enemies.filter(e => e.type === 'cavalry').length;
  const spawnedArcher = state.enemies.filter(e => e.type === 'archer').length;

  let enemyType: EnemyType | null = null;

  if (spawnedInfantry < waveConfig.infantry) {
    enemyType = 'infantry';
  } else if (spawnedArcher < waveConfig.archer) {
    enemyType = 'archer';
  } else if (spawnedCavalry < waveConfig.cavalry) {
    enemyType = 'cavalry';
  }

  if (enemyType) {
    const newEnemy = createEnemy(enemyType, state.player, state.adou);
    return {
      ...state,
      enemies: [...state.enemies, newEnemy],
      enemiesSpawned: state.enemiesSpawned + 1
    };
  }

  return state;
}

export function checkWaveComplete(state: GameState): GameState {
  if (state.phase !== 'playing') {
    return state;
  }

  const waveConfig = WAVE_CONFIG[state.currentWave];
  const totalEnemies = getTotalEnemiesInWave(waveConfig);

  // 如果所有敌军都已生成并且都被消灭
  if (state.enemiesSpawned >= totalEnemies && state.enemies.length === 0) {
    const nextWave = state.currentWave + 1;

    if (nextWave >= WAVE_CONFIG.length) {
      // 所有波次完成
      return {
        ...state,
        phase: 'victory'
      };
    } else {
      // 进入下一波
      return {
        ...state,
        currentWave: nextWave,
        enemiesSpawned: 0,
        waveStartTime: Date.now(),
        totalEnemiesInWave: getTotalEnemiesInWave(WAVE_CONFIG[nextWave])
      };
    }
  }

  return state;
}

export function getWaveProgress(state: GameState): number {
  if (state.currentWave >= WAVE_CONFIG.length) {
    return 100;
  }

  const waveConfig = WAVE_CONFIG[state.currentWave];
  const totalEnemies = getTotalEnemiesInWave(waveConfig);
  const killed = state.enemiesSpawned - state.enemies.length;

  return Math.floor((killed / totalEnemies) * 100);
}