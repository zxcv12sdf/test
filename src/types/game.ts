// 游戏阶段
export type GamePhase = 'start' | 'playing' | 'paused' | 'victory' | 'defeat';

// 角色基础接口
export interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  speed: number;
  vx?: number;
  vy?: number;
}

// 玩家（赵云）
export interface Player extends Entity {
  attackPower: number;
  attackRange: number;
  attackCooldown: number;
  lastAttackTime: number;
  isAttacking: boolean;
  isDashing: boolean;
  isBlocking: boolean;
  dashCooldown: number;
  lastDashTime: number;
  blockCooldown: number;
  lastBlockTime: number;
  dashDistance: number;
  blockDuration: number;
  facing: 'left' | 'right';
  attackAnimationTime: number;
}

// 阿斗
export interface Adou extends Entity {
  targetX: number;
  targetY: number;
  followDelay: number;
}

// 敌军类型
export type EnemyType = 'infantry' | 'cavalry' | 'archer';

// 敌军
export interface Enemy extends Entity {
  type: EnemyType;
  attackPower: number;
  attackRange: number;
  attackCooldown: number;
  lastAttackTime: number;
  isAttacking: boolean;
  target: 'player' | 'adou';
  facing: 'left' | 'right';
}

// 弓箭
export interface Arrow extends Entity {
  damage: number;
  vx: number;
  vy: number;
  target: 'player' | 'adou';
}

// 游戏状态
export interface GameState {
  phase: GamePhase;
  currentWave: number;
  killCount: number;
  player: Player;
  adou: Adou;
  enemies: Enemy[];
  arrows: Arrow[];
  startTime: number;
  waveStartTime: number;
  enemiesSpawned: number;
  totalEnemiesInWave: number;
}

// 按键状态
export interface KeyState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  attack: boolean;
  dash: boolean;
  block: boolean;
}