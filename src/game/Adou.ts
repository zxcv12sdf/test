import { Adou, Player } from '../types/game';
import { ADOU_CONFIG, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants';

export function createAdou(playerX: number, playerY: number): Adou {
  return {
    x: playerX - 60,
    y: playerY,
    width: ADOU_CONFIG.width,
    height: ADOU_CONFIG.height,
    health: ADOU_CONFIG.health,
    maxHealth: ADOU_CONFIG.health,
    speed: ADOU_CONFIG.speed,
    targetX: playerX,
    targetY: playerY,
    followDelay: ADOU_CONFIG.followDelay
  };
}

export function updateAdou(adou: Adou, player: Player): void {
  // 更新目标位置（跟随玩家，保持在玩家左后方）
  adou.targetX = player.x - 40;
  adou.targetY = player.y + 10;

  // 平滑移动到目标位置
  const dx = adou.targetX - adou.x;
  const dy = adou.targetY - adou.y;

  if (Math.abs(dx) > 2) {
    adou.x += dx * 0.05;
  }
  if (Math.abs(dy) > 2) {
    adou.y += dy * 0.05;
  }

  // 边界限制
  adou.x = Math.max(0, Math.min(CANVAS_WIDTH - adou.width, adou.x));
  adou.y = Math.max(0, Math.min(CANVAS_HEIGHT - adou.height, adou.y));
}