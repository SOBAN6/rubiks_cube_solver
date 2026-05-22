import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { CubeState, FaceColor, FACE_COLORS, Face } from '../utils/cubeModel';

interface CubieProps {
  position: [number, number, number];
  colors: (FaceColor | null)[];
}

// Single cubie (small cube) with colored faces
const Cubie: React.FC<CubieProps> = ({ position, colors }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(() => {
    // Order for box geometry materials: right, left, top, bottom, front, back
    const faceColors = [
      colors[0], // right (x+) -> R face
      colors[1], // left (x-) -> L face  
      colors[2], // top (y+) -> U face
      colors[3], // bottom (y-) -> D face
      colors[4], // front (z+) -> F face
      colors[5], // back (z-) -> B face
    ];

    return faceColors.map((color) => {
      if (color) {
        return new THREE.MeshStandardMaterial({
          color: FACE_COLORS[color],
          roughness: 0.2,
          metalness: 0.1,
        });
      } else {
        return new THREE.MeshStandardMaterial({
          color: '#1a1a1a',
          roughness: 0.8,
          metalness: 0.0,
        });
      }
    });
  }, [colors]);

  return (
    <mesh ref={meshRef} position={position} castShadow receiveShadow>
      <boxGeometry args={[0.96, 0.96, 0.96]} />
      {materials.map((material, i) => (
        <primitive key={i} object={material} attach={`material-${i}`} />
      ))}
    </mesh>
  );
};

// Helper to get color from cube state for a specific cubie face
function getCubieFaceColor(
  cube: CubeState, 
  cubieX: number, 
  cubieY: number, 
  cubieZ: number,
  faceDirection: 'right' | 'left' | 'top' | 'bottom' | 'front' | 'back'
): FaceColor | null {
  switch (faceDirection) {
    case 'right': // x = 1, face R
      if (cubieX !== 1) return null;
      return cube.faces.R[(1 - cubieY) * 3 + (1 + cubieZ)];
    case 'left': // x = -1, face L
      if (cubieX !== -1) return null;
      return cube.faces.L[(1 - cubieY) * 3 + (1 - cubieZ)];
    case 'top': // y = 1, face U
      if (cubieY !== 1) return null;
      return cube.faces.U[(1 - cubieZ) * 3 + (1 + cubieX)];
    case 'bottom': // y = -1, face D
      if (cubieY !== -1) return null;
      return cube.faces.D[(1 + cubieZ) * 3 + (1 + cubieX)];
    case 'front': // z = 1, face F
      if (cubieZ !== 1) return null;
      return cube.faces.F[(1 - cubieY) * 3 + (1 + cubieX)];
    case 'back': // z = -1, face B
      if (cubieZ !== -1) return null;
      return cube.faces.B[(1 - cubieY) * 3 + (1 - cubieX)];
    default:
      return null;
  }
}

// The complete 3D Rubik's Cube
interface Cube3DProps {
  cubeState: CubeState;
}

const Cube3D: React.FC<Cube3DProps> = ({ cubeState }) => {
  const groupRef = useRef<THREE.Group>(null);

  // Generate all 26 cubies (excluding center)
  const cubies = useMemo(() => {
    const result: { 
      id: number;
      position: [number, number, number]; 
      colors: (FaceColor | null)[] 
    }[] = [];

    let id = 0;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;

          const colors: (FaceColor | null)[] = [
            getCubieFaceColor(cubeState, x, y, z, 'right'),
            getCubieFaceColor(cubeState, x, y, z, 'left'),
            getCubieFaceColor(cubeState, x, y, z, 'top'),
            getCubieFaceColor(cubeState, x, y, z, 'bottom'),
            getCubieFaceColor(cubeState, x, y, z, 'front'),
            getCubieFaceColor(cubeState, x, y, z, 'back'),
          ];

          result.push({ id: id++, position: [x, y, z], colors });
        }
      }
    }

    return result;
  }, [cubeState]);

  // Gentle idle rotation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {cubies.map((cubie) => (
        <Cubie key={cubie.id} position={cubie.position} colors={cubie.colors} />
      ))}
    </group>
  );
};

// Scene lighting and environment
interface SceneProps {
  cubeState: CubeState;
  isDarkMode: boolean;
}

const Scene: React.FC<SceneProps> = ({ cubeState, isDarkMode }) => {
  const { camera, scene } = useThree();

  useEffect(() => {
    camera.position.set(5, 4, 5);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useEffect(() => {
    scene.background = new THREE.Color(isDarkMode ? '#111827' : '#F9FAFB');
  }, [scene, isDarkMode]);

  return (
    <>
      <ambientLight intensity={isDarkMode ? 0.5 : 0.7} />
      <directionalLight
        position={[8, 10, 5]}
        intensity={isDarkMode ? 1.0 : 1.3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <directionalLight position={[-5, -5, -5]} intensity={0.3} />
      <pointLight position={[0, 5, 0]} intensity={0.4} />

      <Cube3D cubeState={cubeState} />

      <OrbitControls
        enablePan={true}
        panSpeed={0.5}
        minDistance={3}
        maxDistance={15}
        autoRotate={false}
        enableDamping={true}
        dampingFactor={0.05}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial 
          color={isDarkMode ? '#1f2937' : '#e5e7eb'} 
          transparent 
          opacity={0.5}
        />
      </mesh>
    </>
  );
};

interface Cube3DCanvasProps {
  cubeState: CubeState;
  isDarkMode: boolean;
}

const Cube3DCanvas: React.FC<Cube3DCanvasProps> = ({ cubeState, isDarkMode }) => {
  return (
    <div className="w-full h-full min-h-[400px] cursor-move">
      <Canvas
        shadows
        camera={{ position: [5, 4, 5], fov: 45, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
      >
        <Scene cubeState={cubeState} isDarkMode={isDarkMode} />
      </Canvas>
    </div>
  );
};

export default Cube3DCanvas;
