# 🧊 3D Rubik's Cube Solver

A modern, interactive web application that simulates and solves a Rubik's Cube with real-time 3D visualization using React, Three.js, and Tailwind CSS.

![Rubik's Cube Solver](https://img.shields.io/badge/React-18.2-blue)
![Three.js](https://img.shields.io/badge/Three.js-0.160-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)

## ✨ Features

### 🧩 3D Visualization
- Real-time 3D Rubik's Cube rendering with Three.js
- Fully rotatable (mouse drag / touch support)
- Zoomable in/out with scroll
- Smooth lighting and shadows
- Correct standard Rubik's colors: White, Yellow, Red, Orange, Blue, Green

### 🔄 Cube Interaction
- **Button Controls**: U, D, L, R, F, B and primes (U', R', etc.)
- **Keyboard Controls**: 
  - U/I for Up, D/K for Down, L/J for Left, R/L for Right, F for Front, B for Back
  - Shift + key for counter-clockwise moves
- **Reset**: Return cube to solved state
- **Scramble**: Random valid scramble generator (25 moves)

### 🧠 Solver Engine
- Layer-by-Layer (LBL) solving algorithm
- Auto-solve with animated step-by-step visualization
- Manual step-through mode
- Move sequence display
- Solution progress tracking

### 📊 UI/UX Design
- Clean, modern interface with React + Tailwind CSS
- Dark/Light theme toggle
- Responsive layout (desktop & mobile)
- Move history display
- Animation speed control
- Solve timer

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone or download the project
cd rubiks-cube-solver

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## 📁 Project Structure

```
rubiks-cube-solver/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── Cube3D.tsx          # 3D cube visualization (Three.js)
│   │   └── ControlPanel.tsx    # UI controls panel
│   ├── utils/
│   │   ├── cubeModel.ts        # Cube state model & moves
│   │   ├── kociembaSolver.ts   # Kociemba algorithm (framework)
│   │   └── layerSolver.ts      # Layer-by-layer solver
│   ├── App.tsx                 # Main application component
│   ├── main.tsx                # Entry point
│   ├── index.css               # Tailwind styles
│   └── vite-env.d.ts           # Vite types
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## 🎮 How to Use

### Basic Controls
1. **Scramble**: Click "Scramble" or press `Ctrl+S` to randomize the cube
2. **Manual Moves**: Click face buttons or use keyboard shortcuts
3. **Auto Solve**: Click "Auto Solve" to watch the cube solve itself
4. **Step Mode**: Click "Step" to advance one move at a time
5. **Reset**: Click "Reset" or press `Ctrl+Z` to return to solved state

### Keyboard Shortcuts
| Key | Move | Shift+Key |
|-----|------|-----------|
| U / I | Up clockwise | Up counter-clockwise |
| D / K | Down clockwise | Down counter-clockwise |
| L / J | Left clockwise | Left counter-clockwise |
| R / L | Right clockwise | Right counter-clockwise |
| F | Front clockwise | Front counter-clockwise |
| B | Back clockwise | Back counter-clockwise |
| Ctrl+S | Scramble | - |
| Ctrl+Z | Reset | - |

### 3D Navigation
- **Rotate View**: Click and drag
- **Zoom**: Scroll wheel
- **Pan**: Right-click and drag

## 🛠️ Technical Details

### Cube Model
- 6 faces × 9 stickers = 54 total facelets
- Standard color scheme:
  - **U** (Up): White
  - **D** (Down): Yellow
  - **F** (Front): Green
  - **B** (Back): Blue
  - **L** (Left): Orange
  - **R** (Right): Red

### Solver Algorithm
The application implements a **Layer-by-Layer (LBL)** solving approach:
1. White Cross
2. White Corners
3. Second Layer Edges
4. Yellow Cross
5. Yellow Face
6. Position Yellow Corners
7. Orient Yellow Corners
8. Final Edge Permutation

### Performance
- Optimized Three.js rendering with React Three Fiber
- Efficient state management with React hooks
- Smooth animations at 60fps
- Responsive design for all screen sizes

## 📝 Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "three": "^0.160.0",
  "@react-three/fiber": "^8.15.0",
  "@react-three/drei": "^9.92.0",
  "lucide-react": "^0.294.0",
  "tailwindcss": "^3.4.0"
}
```

## 🔮 Future Enhancements

- [ ] Full Kociemba two-phase algorithm
- [ ] CFOP (Fridrich) method option
- [ ] Move notation tutorial
- [ ] Solve statistics and history
- [ ] Multiplayer racing mode
- [ ] Custom color schemes
- [ ] Blindfolded mode

## 📄 License

MIT License - feel free to use and modify!

## 🙏 Acknowledgments

- Three.js and React Three Fiber teams for amazing 3D libraries
- Tailwind CSS for utility-first styling
- Lucide for beautiful icons

---

**Enjoy solving!** 🎯
"# rubiks_cube_solver" 
