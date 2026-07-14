import { Player, Enemy, Arrow, Adou } from '../types/game';
import { checkCollision } from '../utils/collision';

// 处理玩家攻击
export function handlePlayerAttack(player: Player, enemies: Enemy[]): Enemy[] {
  if (!player.isAttacking) {
    return enemies;
  }

  // 创建攻击区域
  const attackDirection = player.facing === 'right' ? 1 : -1;
  const attackBox = {
    x: player.x + (attackDirection > 0 ? player.width : -player.attackRange),
    y: player.y - 10,
    width: player.attackRange,
    height: player.height + 20,
    health: 0,
    maxHealth: 0,
    speed: 0
  };

  // 检测攻击范围内的敌军
  return enemies.map(enemy => {
    if (enemy.health > 0 && checkCollision(attackBox, enemy)) {
      return {
        ...enemy,
        health: enemy.health - player.attackPower
      };
    }
    return enemy;
  });
}

// 处理敌军攻击
export function handleEnemyAttack(
  enemies: Enemy[],
  player: Player,
  adou: Adou,
  currentTime: number
): { player: Player; adou: Adou; arrows: Arrow[] } {
  let newPlayer = { ...player };
  let newAdou = { ...adou };
  const arrows: Arrow[] = [];

  enemies.forEach(enemy => {
    if (enemy.health <= 0 || !enemy.isAttacking) {
      return;
    }

    const timeSinceLastAttack = currentTime - enemy.lastAttackTime;
    if (timeSinceLastAttack < enemy.attackCooldown) {
      return;
    }

    enemy.lastAttackTime = currentTime;

    // 弓箭手发射弓箭
    if (enemy.type === 'archer') {
      const targetEntity = enemy.target === 'player' ? player : adou;
      const dx = targetEntity.x - enemy.x;
      const dy = targetEntity.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const arrowSpeed = 8;

      arrows.push({
        x: enemy.x + enemy.width / 2,
        y: enemy.y + enemy.height / 2,
        width: 20,
        height: 5,
        health: 1,
        maxHealth: 1,
        speed: arrowSpeed,
        damage: enemy.attackPower,
        vx: (dx / dist) * arrowSpeed,
        vy: (dy / dist) * arrowSpeed,
        target: enemy.target
      });
    } else {
      // 近战敌军直接攻击
      const targetEntity = enemy.target === 'player' ? newPlayer : newAdou;

      if (enemy.target === 'player') {
        if (newPlayer.isBlocking) {
          // 格挡成功，不扣血
        } else {
          newPlayer = {
            ...newPlayer,
            health: newPlayer.health - enemy.attackPower
          };
        }
      } else {
        newAdou = {
          ...newAdou,
          health: newAdou.health - enemy.attackPower
        };
      }
    }
  });

  return { player: newPlayer, adou: newAdou, arrows };
}

// 处理弓箭移动和碰撞
export function handleArrows(arrows: Arrow[], player: Player, adou: Adou): { arrows: Arrow[]; player: Player; adou: Adou } {
  let newPlayer = { ...player };
  let newAdou = { ...adou };

  const remainingArrows = arrows.filter(arrow => {
    // 移动弓箭
    arrow.x += arrow.vx;
    arrow.y += arrow.vy;

    // 检测与玩家或阿斗的碰撞
    if (arrow.target === 'player') {
      if (checkCollision(arrow, newPlayer)) {
        if (newPlayer.isBlocking) {
          // 格挡成功
        } else {
          newPlayer = {
            ...newPlayer,
            health: newPlayer.health - arrow.damage
          };
        }
        return false;
      }
    } else {
      if (checkCollision(arrow, newAdou)) {
        newAdou = {
          ...newAdou,
          health: newAdou.health - arrow.damage
        };
        return false;
      }
    }

    // 移除超出屏幕的弓箭
    if (arrow.x < -50 || arrow.x > 1250 || arrow.y < -50 || arrow.y > 650) {
      return false;
    }

    return true;
  });

  return { arrows: remainingArrows, player: newPlayer, adou: newAdou };
}

// 清理死亡对象
export function removeDeadEnemies(enemies: Enemy[]): Enemy[] {
  return enemies.filter(enemy => enemy.health > 0);
}