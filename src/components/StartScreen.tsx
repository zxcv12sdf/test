import React from 'react';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  const [showControls, setShowControls] = React.useState(false);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-amber-50 to-amber-100">
      {/* 背景装饰 */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-32 h-32 bg-red-900 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-amber-700 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center">
        {/* 标题 */}
        <h1 className="text-7xl font-bold mb-4 tracking-widest"
            style={{
              fontFamily: 'serif',
              color: '#8B0000',
              textShadow: '3px 3px 6px rgba(0,0,0,0.2)'
            }}>
          赵云救阿斗
        </h1>

        {/* 副标题 */}
        <p className="text-2xl mb-12 text-gray-700 tracking-wide"
           style={{ fontFamily: 'serif' }}>
          长坂坡·七进七出
        </p>

        {/* 开始按钮 */}
        <button
          onClick={onStart}
          className="px-12 py-4 text-2xl font-bold rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
          style={{
            fontFamily: 'serif',
            backgroundColor: '#FF4C4C',
            color: '#F5F0E1',
            boxShadow: '0 8px 24px rgba(139,0,0,0.3), 0 4px 8px rgba(139,0,0,0.2)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#D63030';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#FF4C4C';
          }}
        >
          开始游戏
        </button>

        {/* 操作说明按钮 */}
        <div className="mt-8">
          <button
            onClick={() => setShowControls(true)}
            className="text-lg text-amber-800 underline hover:text-amber-900 transition-colors"
            style={{ fontFamily: 'serif' }}
          >
            操作说明
          </button>
        </div>
      </div>

      {/* 操作说明弹窗 */}
      {showControls && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowControls(false)}
        >
          <div
            className="bg-amber-50 p-8 rounded-lg max-w-md shadow-2xl border-4 border-amber-800"
            onClick={(e) => e.stopPropagation()}
            style={{ fontFamily: 'serif' }}
          >
            <h2 className="text-3xl font-bold mb-6 text-center" style={{ color: '#8B0000' }}>
              操作说明
            </h2>
            <div className="space-y-4 text-lg text-gray-800">
              <div className="flex items-center">
                <span className="font-bold w-24">移动：</span>
                <span>W/A/S/D 或 方向键</span>
              </div>
              <div className="flex items-center">
                <span className="font-bold w-24">攻击：</span>
                <span>J 或 空格</span>
              </div>
              <div className="flex items-center">
                <span className="font-bold w-24">冲刺：</span>
                <span>K 或 Shift</span>
              </div>
              <div className="flex items-center">
                <span className="font-bold w-24">格挡：</span>
                <span>L 或 Ctrl</span>
              </div>
              <div className="flex items-center">
                <span className="font-bold w-24">暂停：</span>
                <span>Esc</span>
              </div>
              <div className="mt-6 p-4 bg-amber-100 rounded border border-amber-300">
                <p className="text-sm text-gray-700">
                  <strong>目标：</strong>保护阿斗不被敌军攻击，击败所有波次的敌军即可获胜！
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowControls(false)}
              className="mt-6 w-full py-2 rounded transition-colors"
              style={{
                backgroundColor: '#C9A961',
                color: '#1A1A1A'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#B8963D';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#C9A961';
              }}
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
};