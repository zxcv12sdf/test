import { GameState } from '../types/game';
import { COLORS, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants';

export function renderGame(ctx: CanvasRenderingContext2D, state: GameState): void {
  // 清空画布
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // 绘制背景（水墨风格）
  drawBackground(ctx);

  // 绘制阿斗
  drawAdou(ctx, state);

  // 绘制玩家
  drawPlayer(ctx, state);

  // 绘制敌军
  state.enemies.forEach(enemy => {
    drawEnemy(ctx, enemy);
  });

  // 绘制弓箭
  state.arrows.forEach(arrow => {
    drawArrow(ctx, arrow);
  });

  // 绘制攻击效果
  if (state.player.isAttacking) {
    drawAttackEffect(ctx, state.player);
  }
}

function drawBackground(ctx: CanvasRenderingContext2D): void {
  // 天空渐变
  const skyGradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT / 2);
  skyGradient.addColorStop(0, '#F5F0E1');
  skyGradient.addColorStop(1, '#E8E0D0');
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT / 2);

  // 战场地面
  const groundGradient = ctx.createLinearGradient(0, CANVAS_HEIGHT / 2, 0, CANVAS_HEIGHT);
  groundGradient.addColorStop(0, '#D4C4A8');
  groundGradient.addColorStop(1, '#BFA98A');
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, CANVAS_HEIGHT / 2, CANVAS_WIDTH, CANVAS_HEIGHT / 2);

  // 添加一些淡淡的山水意境线条
  ctx.strokeStyle = 'rgba(100, 100, 100, 0.1)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 300, 100 + i * 30);
    ctx.quadraticCurveTo(i * 300 + 100, 50 + i * 20, i * 300 + 200, 100 + i * 30);
    ctx.stroke();
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { player } = state;

  ctx.save();

  // 翻转绘制方向
  if (player.facing === 'left') {
    ctx.translate(player.x + player.width, player.y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(player.x, player.y);
  }

  // 绘制身体
  ctx.fillStyle = COLORS.player;
  ctx.strokeStyle = COLORS.playerOutline;
  ctx.lineWidth = 2;

  // 身体主体
  ctx.beginPath();
  ctx.roundRect(5, 15, 40, 45, 5);
  ctx.fill();
  ctx.stroke();

  // 头部
  ctx.beginPath();
  ctx.arc(25, 10, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 头盔（赵云特征）
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.moveTo(15, 5);
  ctx.lineTo(25, -5);
  ctx.lineTo(35, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 长枪
  ctx.strokeStyle = COLORS.darkRed;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(50, 25);
  ctx.lineTo(85, 25);
  ctx.stroke();

  // 枪头
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.moveTo(85, 25);
  ctx.lineTo(95, 20);
  ctx.lineTo(95, 30);
  ctx.closePath();
  ctx.fill();

  // 格挡效果
  if (player.isBlocking) {
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(25, 30, 35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 冲刺效果
  if (player.isDashing) {
    ctx.strokeStyle = 'rgba(201, 169, 97, 0.5)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-10 - i * 15, 20);
      ctx.lineTo(-20 - i * 15, 30);
      ctx.stroke();
    }
  }

  ctx.restore();

  // 血条
  drawHealthBar(ctx, player.x, player.y - 15, player.width, 8, player.health, player.maxHealth, COLORS.healthBar);
}

function drawAdou(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { adou } = state;

  ctx.save();
  ctx.translate(adou.x, adou.y);

  // 绘制幼童身体
  ctx.fillStyle = COLORS.adou;
  ctx.strokeStyle = COLORS.adouOutline;
  ctx.lineWidth = 2;

  // 身体
  ctx.beginPath();
  ctx.roundRect(5, 10, 20, 30, 4);
  ctx.fill();
  ctx.stroke();

  // 头部（幼童特征，稍大）
  ctx.beginPath();
  ctx.arc(15, 8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 包裹的布料（阿斗被包裹的形象）
  ctx.fillStyle = COLORS.riceWhite;
  ctx.beginPath();
  ctx.roundRect(2, 12, 26, 28, 4);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();

  ctx.restore();

  // 血条
  drawHealthBar(ctx, adou.x, adou.y - 12, adou.width, 6, adou.health, adou.maxHealth, COLORS.healthBar);
}

function drawEnemy(ctx: CanvasRenderingContext2D, enemy: { x: number; y: number; width: number; height: number; type: string; health: number; maxHealth: number; facing: string; isAttacking: boolean }): void {
  ctx.save();

  // 根据敌军类型设置颜色
  let bodyColor: string;
  let outlineColor: string;

  switch (enemy.type) {
    case 'infantry':
      bodyColor = COLORS.infantry;
      outlineColor = COLORS.infantryOutline;
      break;
    case 'cavalry':
      bodyColor = COLORS.cavalry;
      outlineColor = COLORS.cavalryOutline;
      break;
    case 'archer':
      bodyColor = COLORS.archer;
      outlineColor = COLORS.archerOutline;
      break;
    default:
      bodyColor = '#888';
      outlineColor = '#666';
  }

  // 翻转绘制方向
  if (enemy.facing === 'left') {
    ctx.translate(enemy.x + enemy.width, enemy.y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(enemy.x, enemy.y);
  }

  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 2;

  // 根据类型绘制不同形状
  if (enemy.type === 'infantry') {
    // 步兵：方形，带盾牌
    ctx.beginPath();
    ctx.roundRect(5, 10, 30, 40, 3);
    ctx.fill();
    ctx.stroke();

    // 盾牌
    ctx.fillStyle = '#666';
    ctx.beginPath();
    ctx.roundRect(0, 15, 10, 30, 2);
    ctx.fill();
    ctx.stroke();
  } else if (enemy.type === 'cavalry') {
    // 骑兵：马+骑手
    // 马
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.ellipse(30, 40, 25, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 骑手
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(20, 5, 20, 35, 3);
    ctx.fill();
    ctx.stroke();

    // 头
    ctx.beginPath();
    ctx.arc(30, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (enemy.type === 'archer') {
    // 弓箭手：瘦长，带弓
    ctx.beginPath();
    ctx.roundRect(10, 8, 15, 37, 3);
    ctx.fill();
    ctx.stroke();

    // 头
    ctx.beginPath();
    ctx.arc(17, 3, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 弓
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(35, 25, 15, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }

  ctx.restore();

  // 血条
  const barWidth = enemy.width * 0.8;
  const barX = enemy.x + (enemy.width - barWidth) / 2;
  drawHealthBar(ctx, barX, enemy.y - 10, barWidth, 4, enemy.health, enemy.maxHealth, COLORS.healthBar);

  // 攻击状态标记
  if (enemy.isAttacking) {
    ctx.strokeStyle = COLORS.cinnabarRed;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2 + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawArrow(ctx: CanvasRenderingContext2D, arrow: { x: number; y: number; width: number; height: number; vx: number; vy: number }): void {
  ctx.save();
  ctx.translate(arrow.x, arrow.y);

  // 计算箭的旋转角度
  const angle = Math.atan2(arrow.vy, arrow.vx);
  ctx.rotate(angle);

  // 箭身
  ctx.strokeStyle = COLORS.arrow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-arrow.width / 2, 0);
  ctx.lineTo(arrow.width / 2, 0);
  ctx.stroke();

  // 箭头
  ctx.fillStyle = COLORS.darkRed;
  ctx.beginPath();
  ctx.moveTo(arrow.width / 2, 0);
  ctx.lineTo(arrow.width / 2 - 8, -4);
  ctx.lineTo(arrow.width / 2 - 8, 4);
  ctx.closePath();
  ctx.fill();

  // 箭羽
  ctx.strokeStyle = '#8B4513';
  ctx.beginPath();
  ctx.moveTo(-arrow.width / 2, 0);
  ctx.lineTo(-arrow.width / 2 + 6, -3);
  ctx.moveTo(-arrow.width / 2, 0);
  ctx.lineTo(-arrow.width / 2 + 6, 3);
  ctx.stroke();

  ctx.restore();
}

function drawAttackEffect(ctx: CanvasRenderingContext2D, player: { x: number; y: number; width: number; height: number; facing: string; attackRange: number }): void {
  ctx.save();

  const direction = player.facing === 'right' ? 1 : -1;
  const startX = player.x + (direction > 0 ? player.width : -player.attackRange);
  const startY = player.y - 10;

  // 攻击弧线
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(
    player.x + player.width / 2,
    player.y + player.height / 2,
    player.attackRange / 2,
    direction > 0 ? -Math.PI / 4 : Math.PI - Math.PI / 4,
    direction > 0 ? Math.PI / 4 : Math.PI + Math.PI / 4
  );
  ctx.stroke();

  // 攻击光效
  ctx.fillStyle = 'rgba(201, 169, 97, 0.3)';
  ctx.beginPath();
  ctx.ellipse(
    startX + player.attackRange / 2 * direction,
    startY + player.height / 2,
    player.attackRange / 2,
    20,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();
}

function drawHealthBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  health: number,
  maxHealth: number,
  color: string
): void {
  const healthPercent = health / maxHealth;
  const healthWidth = width * healthPercent;

  // 背景
  ctx.fillStyle = COLORS.healthBarBg;
  ctx.fillRect(x, y, width, height);

  // 当前血量
  ctx.fillStyle = color;
  ctx.fillRect(x, y, healthWidth, height);

  // 边框
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, height);
}