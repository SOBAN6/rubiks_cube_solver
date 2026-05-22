import React, { useState, useCallback, useEffect, useRef } from 'react';
import { CubeState, Move, Face } from './utils/cubeModel';
import { LayerSolver } from './utils/layerSolver';
import Cube3DCanvas from './components/Cube3D';
import ControlPanel from './components/ControlPanel';
import { Trophy, AlertCircle } from 'lucide-react';

function App() {
  const [cubeState, setCubeState] = useState<CubeState>(() => new CubeState());
  const [moveHistory, setMoveHistory] = useState<Move[]>([]);
  const [solutionMoves, setSolutionMoves] = useState<Move[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSolving, setIsSolving] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [solveTime, setSolveTime] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [isScrambled, setIsScrambled] = useState(false);

  const solverRef = useRef(new LayerSolver());
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Check system preference for dark mode
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  // Apply dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handle cube move
  const handleMove = useCallback((move: Move) => {
    setCubeState(prev => {
      const newState = prev.clone();
      newState.applyMove(move);
      return newState;
    });
    setMoveHistory(prev => [...prev, move]);

    if (startTimeRef.current === null && !isScrambled) {
      startTimeRef.current = Date.now();
    }
  }, [isScrambled]);

  // Handle scramble
  const handleScramble = useCallback(() => {
    const scramble = CubeState.generateScramble(25);
    setCubeState(prev => {
      const newState = prev.clone();
      newState.applyMoves(scramble);
      return newState;
    });
    setMoveHistory(prev => [...prev, ...scramble]);
    setSolutionMoves([]);
    setCurrentStep(0);
    setIsScrambled(true);
    setSolveTime(null);
    startTimeRef.current = null;
  }, []);

  // Handle reset
  const handleReset = useCallback(() => {
    setCubeState(new CubeState());
    setMoveHistory([]);
    setSolutionMoves([]);
    setCurrentStep(0);
    setIsSolving(false);
    setIsScrambled(false);
    setSolveTime(null);
    startTimeRef.current = null;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  }, []);

  // Handle solve
  const handleSolve = useCallback(async () => {
    if (cubeState.isSolved()) return;

    setIsSolving(true);
    const startTime = Date.now();

    try {
      const solver = solverRef.current;
      const solution = solver.solve(cubeState);

      setSolutionMoves(solution);
      setCurrentStep(0);

      // Animate solution
      for (let i = 0; i < solution.length; i++) {
        await new Promise(resolve => {
          const delay = 500 / animationSpeed;
          setTimeout(() => {
            setCubeState(prev => {
              const newState = prev.clone();
              newState.applyMove(solution[i]);
              return newState;
            });
            setCurrentStep(i + 1);
            resolve(undefined);
          }, delay);
        });
      }

      const endTime = Date.now();
      setSolveTime(endTime - startTime);
      setIsScrambled(false);
    } catch (error) {
      console.error('Solve error:', error);
    } finally {
      setIsSolving(false);
    }
  }, [cubeState, animationSpeed]);

  // Handle step solve
  const handleStepSolve = useCallback(() => {
    if (solutionMoves.length === 0) {
      const solver = solverRef.current;
      const solution = solver.solve(cubeState);
      setSolutionMoves(solution);
      setCurrentStep(0);
    } else if (currentStep < solutionMoves.length) {
      const move = solutionMoves[currentStep];
      setCubeState(prev => {
        const newState = prev.clone();
        newState.applyMove(move);
        return newState;
      });
      setCurrentStep(prev => prev + 1);
    }
  }, [cubeState, solutionMoves, currentStep]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSolving) return;

      const key = e.key.toUpperCase();
      const isPrime = e.shiftKey;

      const moveMap: Record<string, Face> = {
        'U': 'U', 'I': 'U',
        'D': 'D', 'K': 'D',
        'L': 'L', 'J': 'L',
        'R': 'R', 'L': 'R',
        'F': 'F', 'F': 'F',
        'B': 'B', 'B': 'B',
      };

      // Better key mapping
      const keyToMove: Record<string, Move> = {
        'U': 'U', 'I': 'U',
        'D': 'D', 'K': 'D',
        'L': 'L', 'J': 'L',
        'R': 'R', 'L': 'R', // Note: 'L' is used for both, fix below
        'F': 'F',
        'B': 'B',
      };

      // Improved mapping
      let move: Move | null = null;

      if (key === 'U' || key === 'I') move = isPrime ? "U'" : 'U';
      else if (key === 'D' || key === 'K') move = isPrime ? "D'" : 'D';
      else if (key === 'L' || key === 'J') move = isPrime ? "L'" : 'L';
      else if (key === 'R' || key === 'L') {
        if (key === 'R') move = isPrime ? "R'" : 'R';
        else if (key === 'L' && !isPrime) move = 'L';
      }
      else if (key === 'F') move = isPrime ? "F'" : 'F';
      else if (key === 'B') move = isPrime ? "B'" : 'B';
      else if (key === 'S' && e.ctrlKey) {
        e.preventDefault();
        handleScramble();
        return;
      }
      else if (key === 'Z' && e.ctrlKey) {
        e.preventDefault();
        handleReset();
        return;
      }

      if (move) {
        e.preventDefault();
        handleMove(move);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove, handleScramble, handleReset, isSolving]);

  const isSolved = cubeState.isSolved();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Rubik's Cube Solver</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">3D Interactive Solver</p>
            </div>
          </div>

          {isSolved && isScrambled && (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-lg">
              <Trophy className="w-5 h-5" />
              <span className="font-semibold">Solved!</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 3D Cube */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 dark:text-white">3D Visualization</h2>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <AlertCircle className="w-4 h-4" />
                  <span>Drag to rotate • Scroll to zoom</span>
                </div>
              </div>
              <div className="h-[500px] lg:h-[600px]">
                <Cube3DCanvas cubeState={cubeState} isDarkMode={isDarkMode} />
              </div>
            </div>
          </div>

          {/* Control Panel */}
          <div className="lg:col-span-1">
            <ControlPanel
              onMove={handleMove}
              onScramble={handleScramble}
              onReset={handleReset}
              onSolve={handleSolve}
              onStepSolve={handleStepSolve}
              isSolving={isSolving}
              isDarkMode={isDarkMode}
              onToggleTheme={() => setIsDarkMode(!isDarkMode)}
              moveHistory={moveHistory}
              currentStep={currentStep}
              solutionMoves={solutionMoves}
              animationSpeed={animationSpeed}
              onSpeedChange={setAnimationSpeed}
              solveTime={solveTime}
            />
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">How to Play</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Click face buttons or use keyboard</li>
              <li>• U/D/L/R/F/B for clockwise</li>
              <li>• Shift + key for counter-clockwise</li>
              <li>• Drag 3D cube to change view</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Features</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Real-time 3D visualization</li>
              <li>• Auto-solve with animation</li>
              <li>• Step-by-step solving mode</li>
              <li>• Move history tracking</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Shortcuts</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Ctrl+S: Scramble</li>
              <li>• Ctrl+Z: Reset</li>
              <li>• U/I, D/K, L/J, R/L, F, B</li>
              <li>• Dark/Light theme toggle</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
