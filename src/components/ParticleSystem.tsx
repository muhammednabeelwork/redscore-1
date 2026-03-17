import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generators } from '../generators';
import { OrbSettings } from '../types';

interface ParticleSystemProps {
  settings: OrbSettings;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({ settings }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 5000;
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetColor = useMemo(() => new THREE.Color(), []);
  
  const currentPositions = useMemo(() => {
    const pos = [];
    let seed = 12345;
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };
    
    for (let i = 0; i < count; i++) {
      pos.push(new THREE.Vector3(
        (random() - 0.5) * 100,
        (random() - 0.5) * 100,
        (random() - 0.5) * 100
      ));
    }
    return pos;
  }, []);

  const mouseOffsets = useMemo(() => {
    return Array.from({ length: count }, () => new THREE.Vector3());
  }, []);

  const prevMouse = useRef({ x: 0, y: 0 });
  const idleTime = useRef(0);
  const visualRFactor = useRef(0);

  // Alphabet "R" voxel points - Arranged in a precise 3D lattice
  const rPoints = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const grid = [
      "XXXXXXXX  ",
      "XXXXXXXXX ",
      "XX     XX ",
      "XX     XX ",
      "XX     XX ",
      "XXXXXXXXX ",
      "XXXXXXXX  ",
      "XXXXXXXXX ",
      "XX    XXX ",
      "XX     XX ",
      "XX     XX ",
      "XX     XX ",
      "XX     XX ",
      "XX     XX ",
    ];
    
    const scale = 4;
    const voxels: {x: number, y: number}[] = [];

    // Find all active voxels
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x] === 'X') {
          voxels.push({ x, y });
        }
      }
    }

    // Calculate lattice density per voxel
    // We have 5000 particles and ~80 voxels. 
    // 5000 / 80 = 62.5. A 4x4x4 lattice gives 64 points per voxel.
    const latticeSize = 4; 
    const step = scale / latticeSize;

    for (const voxel of voxels) {
      for (let lz = 0; lz < latticeSize; lz++) {
        for (let ly = 0; ly < latticeSize; ly++) {
          for (let lx = 0; lx < latticeSize; lx++) {
            points.push(new THREE.Vector3(
              (voxel.x - 4) * scale + (lx - (latticeSize-1)/2) * step,
              (7 - voxel.y) * scale + (ly - (latticeSize-1)/2) * step,
              (lz - (latticeSize-1)/2) * step * 2 // Slightly more depth
            ));
          }
        }
      }
    }

    // If we have more points than particles, we'll just use the first 'count'
    // If we have fewer, we'll wrap around (though with 4x4x4 we should have ~5120)
    const finalPoints: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      finalPoints.push(points[i % points.length]);
    }

    return finalPoints;
  }, [count]);

  const geometry = useMemo(() => new THREE.TetrahedronGeometry(1, 0), []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ 
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
  }), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    const currentOrb = settings.currentOrb;
    const generator = generators[currentOrb];

    // Mouse position in normalized device coordinates (-1 to +1)
    const mouseX = state.mouse.x * 60;
    const mouseY = state.mouse.y * 40;
    const mouseVec = new THREE.Vector3(mouseX, mouseY, 0);

    // Mouse movement detection
    const dx = state.mouse.x - prevMouse.current.x;
    const dy = state.mouse.y - prevMouse.current.y;
    const move = Math.sqrt(dx * dx + dy * dy);
    prevMouse.current = { x: state.mouse.x, y: state.mouse.y };

    // Idle logic: 
    // 0-2s: Normal animation
    // 2-8s: Transition to R
    // 8s+: Static R
    if (move > 0.005) { // Increased threshold slightly to avoid micro-jitters resetting it
      idleTime.current = 0;
    } else {
      idleTime.current += delta;
    }

    // Calculate transition factor (0 to 1)
    // Starts at 2s, ends at 8s
    const tStart = 2;
    const tEnd = 8;
    const targetRFactor = Math.max(0, Math.min(1, (idleTime.current - tStart) / (tEnd - tStart)));
    
    // Smooth transition for rFactor
    if (targetRFactor > visualRFactor.current) {
      // Settling in follows the idle timer
      visualRFactor.current = targetRFactor;
    } else {
      // Returning to sphere takes exactly 1 second
      visualRFactor.current = Math.max(0, visualRFactor.current - delta / 1.0);
    }
    
    const rFactor = visualRFactor.current;
    
    for (let i = 0; i < count; i++) {
      // Get base animation position
      generator(i, count, time, targetPos, targetColor, settings);
      
      if (rFactor > 0) {
        const rPos = rPoints[i].clone();
        
        // Add subtle "breathing" jitter to R, but reduce it as it settles
        const settleFactor = 1 - rFactor;
        rPos.x += (Math.sin(i + time) * 2 * settleFactor);
        rPos.y += (Math.cos(i * 1.5 + time) * 2 * settleFactor);
        rPos.z += (Math.sin(i * 0.5 + time) * 2 * settleFactor);
        
        // Lerp from animation position to R position based on rFactor
        targetPos.lerp(rPos, rFactor);
        
        // Color shift to bright red as it forms R
        const rColor = new THREE.Color('#ff0000');
        targetColor.lerp(rColor, rFactor * 0.9);
      }

      // Calculate mouse interaction (Repulsion/Dispersion)
      // Only apply if R is not fully formed or if mouse is moving
      const dist = targetPos.distanceTo(mouseVec);
      const repulsionRadius = 25;
      const repulsionStrength = 15;

      if (dist < repulsionRadius && idleTime.current < tEnd) {
        const force = (1 - dist / repulsionRadius) * repulsionStrength;
        const dir = new THREE.Vector3().subVectors(targetPos, mouseVec).normalize();
        mouseOffsets[i].add(dir.multiplyScalar(force * 0.2));
      }

      // Decay the mouse offset
      mouseOffsets[i].multiplyScalar(0.92);

      // Final position
      const finalPos = targetPos.clone().add(mouseOffsets[i]);
      
      // Responsive lerp: faster when moving, slower when settling
      const lerpSpeed = rFactor > 0.9 ? 0.05 : 0.12;
      currentPositions[i].lerp(finalPos, lerpSpeed);

      dummy.position.copy(currentPositions[i]);
      dummy.scale.setScalar(settings.particleSize);
      dummy.updateMatrix();
      
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, targetColor);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, count]} />
  );
};
