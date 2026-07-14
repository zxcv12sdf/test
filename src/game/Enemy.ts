import { Enemy, EnemyType, Player, Adou } from '../types/game';
import { ENEMY_CONFIG, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants';
import { getDirection } from '../utils/collision';

export function createEnemy(type: EnemyType, player: Player, adou: Adou): Enemy {
  const config = ENEMY_CONFIG[type];

  // 在画布边缘随机生成位置
  let x: number, y: number;
  const side = Math.floor(Math.random() * 4);

  switch (side) {
    case 0: // 上方
      x = Math.random() * CANVAS_WIDTH;
      y = -config.height;
      break;
    case 1: // 右方
      x = CANVAS_WIDTH;
      y = Math.random() * CANVAS_HEIGHT;
      break;
    case 2: // 下方
      x = Math.random() * CANVAS_WIDTH;
      y = CANVAS_HEIGHT;
      break;
    default: // 左方
      x = -config.width;
      y = Math.random() * CANVAS_HEIGHT;
      break;
  }

  // 弓箭手优先攻击阿斗，其他随机选择目标
  const target: 'player' | 'adou' = type === 'archer'
    ? (Math.random() > 0.5 ? 'adou' : 'player')
    : 'player';

  return {
    x,
    y,
    width: config.width,
    height: config.height,
    health: config.health,
    maxHealth: config.health,
    speed: config.speed,
    type,
    attackPower: config.attackPower,
    attackRange: config.attackRange,
    attackCooldown: config.attackCooldown,
    lastAttackTime: 0,
    isAttacking: false,
    target,
    facing: 'right'
  };
}

export function updateEnemy(enemy: Enemy, player: Player, adou: Adou, currentTime: number): void {
  // 选择目标
  const targetEntity = enemy.target === 'player' ? player : adou;

  // 计算到目标的距离
  const targetCenterX = targetEntity.x + targetEntity.width / 2;
  const targetCenterY = targetEntity.y + targetEntity.height / 2;
  const enemyCenterX = enemy.x + enemy.width / 2;
  const enemyCenterY = enemy.y + enemy.height / 2;

  const dist = Math.sqrt(
    (targetCenterX - enemyCenterX) ** 2 +
    (targetCenterY - enemyCenterY) ** 2
  );

  // 更新朝向
  if (targetCenterX < enemyCenterX) {
    enemy.facing = 'left';
  } else {
    enemy.facing = 'right';
  }

  // 如果在攻击范围内，停止移动并攻击
  if (dist <= enemy.attackRange) {
    enemy.isAttacking = true;
    return;
  }

  // 移动向目标
  enemy.isAttacking = false;
  const { vx, vy } = getDirection(enemyCenterX, enemyCenterY, targetCenterX, targetCenterY);

  enemy.x += vx * enemy.speed;
  enemy.y += vy * enemy.speed;

  // 边界限制
  enemy.x = Math.max(-enemy.width, Math.min(CANVAS_WIDTH, enemy.x));
  enemy.y = Math.max(-enemy.height, Math.min(CANVAS_HEIGHT, enemy.y));
}

export function getTotalEnemiesInWave(waveConfig: { infantry: number; cavalry: number; archer: number }): number {
  return waveConfig.infantry + waveConfig.cavalry + waveConfig.archer;
}