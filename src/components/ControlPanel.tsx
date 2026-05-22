import React from 'react';
import { 
  RotateCcw, Shuffle, Play, Pause, SkipForward, 
  Moon, Sun, ChevronRight, Timer, Zap, HelpCircle 
} from 'lucide-react';
import { Move, Face, FACE_NAMES } from '../utils/cubeModel';

interface ControlPanelProps {
  onMove: (move: Move) => void;
  onScramble: () => void;
  onReset: () => void;
  onSolve: () => void;
  onStepSolve: () => void;
  isSolving: boolean;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  moveHistory: Move[];
  currentStep: number;
  solutionMoves: Move[];
  animationSpeed: number;
  onSpeedChange: (speed: number) => void;
  solveTime: number | null;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  onMove,
  onScramble,
  onReset,
  onSolve,
  onStepSolve,
  isSolving,
  isDarkMode,
  onToggleTheme,
  moveHistory,
  currentStep,
  solutionMoves,
  animationSpeed,
  onSpeedChange,
  solveTime,
}) => {
  const faces: Face[] = ['U', 'D', 'L', 'R', 'F', 'B'];

  return (
    <div className="flex flex-col gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800 dark:text-white">Controls</h2>
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {isDarkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
        </button>
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onScramble}
          disabled={isSolving}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
        >
          <Shuffle className="w-4 h-4" />
          Scramble
        </button>
        <button
          onClick={onReset}
          disabled={isSolving}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>

      {/* Solve Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onSolve}
          disabled={isSolving}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
        >
          <Play className="w-4 h-4" />
          Auto Solve
        </button>
        <button
          onClick={onStepSolve}
          disabled={isSolving}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
        >
          <SkipForward className="w-4 h-4" />
          Step
        </button>
      </div>

      {/* Face Move Buttons */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Face Moves</h3>
        <div className="grid grid-cols-3 gap-1">
          {faces.map(face => (
            <React.Fragment key={face}>
              <button
                onClick={() => onMove(`${face}'` as Move)}
                disabled={isSolving}
                className="px-2 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 rounded font-mono transition-colors"
              >
                {face}′
              </button>
              <button
                onClick={() => onMove(face)}
                disabled={isSolving}
                className="px-2 py-1.5 text-sm bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 disabled:opacity-50 rounded font-mono font-bold transition-colors"
              >
                {face}
              </button>
              <button
                onClick={() => onMove(`${face}2` as Move)}
                disabled={isSolving}
                className="px-2 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 rounded font-mono transition-colors"
              >
                {face}2
              </button>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Animation Speed */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Speed</h3>
          <Zap className="w-4 h-4 text-yellow-500" />
        </div>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={animationSpeed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Slow</span>
          <span>{animationSpeed.toFixed(1)}x</span>
          <span>Fast</span>
        </div>
      </div>

      {/* Timer */}
      {solveTime !== null && (
        <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
          <Timer className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
          <span className="text-sm font-mono text-yellow-800 dark:text-yellow-200">
            {(solveTime / 1000).toFixed(2)}s
          </span>
        </div>
      )}

      {/* Solution Progress */}
      {solutionMoves.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400">
            Solution ({currentStep}/{solutionMoves.length})
          </h3>
          <div className="max-h-32 overflow-y-auto p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div className="flex flex-wrap gap-1">
              {solutionMoves.map((move, i) => (
                <span
                  key={i}
                  className={`px-1.5 py-0.5 text-xs font-mono rounded ${
                    i < currentStep
                      ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                      : i === currentStep
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 ring-2 ring-blue-400'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {move}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Move History */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400">
          History ({moveHistory.length})
        </h3>
        <div className="max-h-24 overflow-y-auto p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <p className="text-xs font-mono text-gray-600 dark:text-gray-400">
            {moveHistory.length > 0 ? moveHistory.join(' ') : 'No moves yet'}
          </p>
        </div>
      </div>

      {/* Keyboard Shortcuts Help */}
      <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <HelpCircle className="w-3 h-3" />
          <span>Keys: U-I, D-K, L-J, R-L, F-F, B-B (+Shift for prime)</span>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
