import React from 'react';
import { Canvas, extend } from '@react-three/fiber';
import { OrbitControls, Effects } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import { ParticleSystem } from './ParticleSystem';
import * as THREE from 'three';
import { OrbSettings } from '../types';

extend({ UnrealBloomPass });

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      unrealBloomPass: THREE.ShaderMaterial; // More specific than any
    }
  }
}

interface OrbCanvasProps {
  settings: OrbSettings;
  isLoading: boolean;
}

export const OrbCanvas: React.FC<OrbCanvasProps> = ({ settings, isLoading }) => {
  const getGlow = () => {
    if (settings.currentOrb === 'sphere') return settings.sphere.glow;
    return 1.5; // Default glow for other orbs
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-black">
      <Canvas camera={{ position: [0, 0, 100], fov: 60 }}>
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 50, 200]} />
        
        <ParticleSystem settings={settings} />
        
        <OrbitControls 
          enableRotate={true}
          mouseButtons={{
            LEFT: undefined,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.ROTATE
          }}
          enableZoom={true}
          enablePan={false}
          autoRotate={!isLoading} 
          autoRotateSpeed={0.5} 
          enableDamping 
          dampingFactor={0.05}
          enabled={!isLoading}
        />

        <Effects disableGamma>
          {/* @ts-expect-error - unrealBloomPass is extended but type-checking might still complain */}
          <unrealBloomPass 
            threshold={0} 
            strength={getGlow()} 
            radius={0.4} 
          />
        </Effects>
      </Canvas>
    </div>
  );
};
