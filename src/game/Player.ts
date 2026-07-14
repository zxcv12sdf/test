import { Player, KeyState } from '../types/game';
import { PLAYER_CONFIG, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants';

export function createPlayer(): Player {
  return {
    x: CANVAS_WIDTH / 2 - PLAYER_CONFIG.width / 2,
    y: CANVAS_HEIGHT / 2 - PLAYER_CONFIG.height / 2,
    width: PLAYER_CONFIG.width,
    height: PLAYER_CONFIG.height,
    health: PLAYER_CONFIG.health,
    maxHealth: PLAYER_CONFIG.health,
    speed: PLAYER_CONFIG.speed,
    attackPower: PLAYER_CONFIG.attackPower,
    attackRange: PLAYER_CONFIG.attackRange,
    attackCooldown: PLAYER_CONFIG.attackCooldown,
    lastAttackTime: 0,
    isAttacking: false,
    isDashing: false,
    isBlocking: false,
    dashDistance: PLAYER_CONFIG.dashDistance,
    dashCooldown: PLAYER_CONFIG.dashCooldown,
    lastDashTime: 0,
    blockDuration: PLAYER_CONFIG.blockDuration,
    blockCooldown: PLAYER_CONFIG.blockCooldown,
    lastBlockTime: 0,
    facing: 'right',
    attackAnimationTime: 0
  };
}

export function updatePlayer(
  player: Player,
  keys: KeyState,
  canvasWidth: number,
  canvasHeight: number,
  currentTime: number
): void {
  // 更新朝向
  if (keys.left) {
    player.facing = 'left';
  } else if (keys.right) {
    player.facing = 'right';
  }

  // 冲刺
  if (keys.dash && !player.isDashing) {
    const timeSinceLastDash = currentTime - player.lastDashTime;
    if (timeSinceLastDash >= player.dashCooldown) {
      player.isDashing = true;
      player.lastDashTime = currentTime;

      const dashDirection = player.facing === 'right' ? 1 : -1;
      const targetX = player.x + dashDirection * player.dashDistance;

      player.x = Math.max(0, Math.min(canvasWidth - player.width, targetX));
    }
  }

  if (player.isDashing) {
    if (currentTime - player.lastDashTime >= 200) {
      player.isDashing = false;
    }
  }

  // 格挡
  if (keys.block && !player.isBlocking) {
    const timeSinceLastBlock = currentTime - player.lastBlockTime;
    if (timeSinceLastBlock >= player.blockCooldown) {
      player.isBlocking = true;
      player.lastBlockTime = currentTime;
    }
  }

  if (player.isBlocking) {
    if (currentTime - player.lastBlockTime >= player.blockDuration) {
      player.isBlocking = false;
    }
  }

  // 移动
  if (!player.isDashing && !player.isBlocking) {
    if (keys.up) {
      player.y = Math.max(0, player.y - player.speed);
    }
    if (keys.down) {
      player.y = Math.min(canvasHeight - player.height, player.y + player.speed);
    }
    if (keys.left) {
      player.x = Math.max(0, player.x - player.speed);
    }
    if (keys.right) {
      player.x = Math.min(canvasWidth - player.width, player.x + player.speed);
    }
  }

  // 攻击动画计时
  if (player.isAttacking) {
    if (currentTime - player.attackAnimationTime >= 300) {
      player.isAttacking = false;
    }
  }
}

export function playerAttack(player: Player, currentTime: number): boolean {
  if (player.isDashing || player.isBlocking) {
    return false;
  }

  const timeSinceLastAttack = currentTime - player.lastAttackTime;
  if (timeSinceLastAttack < player.attackCooldown) {
    return false;
  }

  player.isAttacking = true;
  player.lastAttackTime = currentTime;
  player.attackAnimationTime = currentTime;
  return true;
}