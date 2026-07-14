import React from 'react';
import { GameState } from '../types/game';

interface HUDProps {
  gameState: GameState;
}

export const HUD: React.FC<HUDProps> = ({ gameState }) => {
  const { player, adou, currentWave, killCount } = gameState;

  return (
    <>
      {/* 左上角状态栏 */}
      <div className="absolute top-4 left-4 z-20">
        {/* 赵云血条 */}
        <div className="mb-3">
          <div className="text-sm font-bold mb-1 text-gray-800" style={{ fontFamily: 'serif' }}>
            赵云
          </div>
          <div className="w-40 h-3 bg-red-900 rounded-full overflow-hidden shadow-md">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${(player.health / player.maxHealth) * 100}%`,
                backgroundColor: '#32CD32'
              }}
            />
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {Math.max(0, Math.floor(player.health))} / {player.maxHealth}
          </div>
        </div>

        {/* 阿斗血条 */}
        <div>
          <div className="text-sm font-bold mb-1 text-gray-800" style={{ fontFamily: 'serif' }}>
            阿斗
          </div>
          <div className="w-40 h-3 bg-red-900 rounded-full overflow-hidden shadow-md">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${(adou.health / adou.maxHealth) * 100}%`,
                backgroundColor: adou.health < 30 ? '#FF4C4C' : '#50C878'
              }}
            />
          </div>
          <div className="text-xs text-gray-600 mt-1">
            {Math.max(0, Math.floor(adou.health))} / {adou.maxHealth}
          </div>
        </div>
      </div>

      {/* 右上角游戏信息 */}
      <div className="absolute top-4 right-4 text-right z-20">
        <div className="bg-amber-100 bg-opacity-80 px-4 py-2 rounded-lg shadow-md">
          <div className="text-lg font-bold text-gray-800" style={{ fontFamily: 'serif' }}>
            第 {currentWave + 1} 波
          </div>
          <div className="text-sm text-gray-700">
            击杀: {killCount}
          </div>
        </div>
      </div>

      {/* 底部技能提示 */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex gap-4 bg-amber-100 bg-opacity-80 px-6 py-3 rounded-lg shadow-md">
          <div className="text-center">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white font-bold shadow">
              J
            </div>
            <div className="text-xs mt-1 text-gray-700" style={{ fontFamily: 'serif' }}>
              攻击
            </div>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 bg-purple-600 rounded flex items-center justify-center text-white font-bold shadow">
              K
            </div>
            <div className="text-xs mt-1 text-gray-700" style={{ fontFamily: 'serif' }}>
              冲刺
            </div>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 bg-yellow-600 rounded flex items-center justify-center text-white font-bold shadow">
              L
            </div>
            <div className="text-xs mt-1 text-gray-700" style={{ fontFamily: 'serif' }}>
              格挡
            </div>
          </div>
        </div>
      </div>
    </>
  );
};