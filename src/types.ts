import * as THREE from 'three';

export type OrbType = '4d-flow' | 'quantum-crystals' | 'sphere' | 'thinking';

export interface ThinkingSettings {
  chaos: number;
  speed: number;
}

export interface SphereSettings {
  frequency: number;
  glow: number;
}

export interface FlowSettings {
  hyperScale: number;
  flowRate: number;
  twist: number;
  thickness: number;
  fluctuation: number;
}

export interface CrystalSettings {
  density: number;
  flux: number;
  entropy: number;
}

export interface OrbSettings {
  color: string;
  particleSize: number;
  currentOrb: OrbType;
  isTalking: boolean;
  sphere: SphereSettings;
  flow: FlowSettings;
  crystal: CrystalSettings;
  thinking: ThinkingSettings;
}

export const INITIAL_SETTINGS: OrbSettings = {
  color: '#ff3333',
  particleSize: 0.25,
  currentOrb: 'sphere',
  isTalking: false,
  sphere: {
    frequency: 1.0,
    glow: 2.5,
  },
  flow: {
    hyperScale: 180,
    flowRate: 0.4,
    twist: 4.2,
    thickness: 0.8,
    fluctuation: 0.6,
  },
  crystal: {
    density: 5,
    flux: 1.2,
    entropy: 0.5,
  },
  thinking: {
    chaos: 1.2,
    speed: 0.5,
  },
};

export interface ParticleData {
  position: THREE.Vector3;
  target: THREE.Vector3;
  color: THREE.Color;
}
