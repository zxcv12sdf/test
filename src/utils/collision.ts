import { Entity } from '../types/game';

// 矩形碰撞检测（AABB）
export function checkCollision(a: Entity, b: Entity): boolean {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}

// 计算两点之间的距离
export function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

// 检查点是否在矩形内
export function pointInRect(px: number, py: number, rect: Entity): boolean {
  return px >= rect.x &&
         px <= rect.x + rect.width &&
         py >= rect.y &&
         py <= rect.y + rect.height;
}

// 计算移动方向
export function getDirection(fromX: number, fromY: number, toX: number, toY: number): { vx: number; vy: number } {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist === 0) {
    return { vx: 0, vy: 0 };
  }

  return {
    vx: dx / dist,
    vy: dy / dist
  };
}