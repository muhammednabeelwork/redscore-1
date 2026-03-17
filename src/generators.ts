import * as THREE from 'three';
import { OrbSettings } from './types';

type GeneratorFn = (i: number, count: number, time: number, target: THREE.Vector3, color: THREE.Color, settings: OrbSettings) => void;

export const generators: Record<string, GeneratorFn> = {
  '4d-flow': (i, count, time, target, color, settings) => {
    const s = settings.flow;
    const size = s.hyperScale;
    const flow = s.flowRate;
    const twist = s.twist;
    const thick = s.thickness;
    const energy = s.fluctuation;
    
    const norm = i / count;
    const windings = 210.0;
    const u = norm * Math.PI * 2.0 * windings;
    const v = i * 0.618033988749895 * Math.PI * 2.0;
    
    const t = time * flow;
    const talkingPulse = settings.isTalking ? Math.sin(time * 15) * 0.5 : 0;
    const pulse = Math.sin(u * 3.0 + time * 1.5) * Math.cos(v * 4.0 - time * 2.1) * (energy + talkingPulse);
    const activeThick = thick + pulse * 0.25;
    const expansion = 1.0 + pulse * 0.15 + talkingPulse * 0.2;
    
    const x4 = Math.cos(u) * expansion;
    const y4 = Math.sin(u) * expansion;
    const z4 = Math.cos(v) * activeThick;
    const w4 = Math.sin(v) * activeThick;
    
    const alpha = t;
    const ca = Math.cos(alpha);
    const sa = Math.sin(alpha);
    const x4_rot = x4 * ca - w4 * sa;
    const w4_rot = x4 * sa + w4 * ca;
    
    const beta = t * 0.618 + norm * twist;
    const cb = Math.cos(beta);
    const sb = Math.sin(beta);
    const y4_rot = y4 * cb - z4 * sb;
    const z4_rot = y4 * sb + z4 * cb;
    
    const denom = 5.0 - w4_rot;
    const projScale = size / denom;
    
    target.set(x4_rot * projScale, y4_rot * projScale, z4_rot * projScale);
    
    // Red family hue (0 to 0.05 or 0.95 to 1.0)
    const hueOffset = (norm * 0.1 + w4_rot * 0.02 + time * 0.01);
    const hue = (hueOffset % 0.1) - 0.05; // Centered around 0
    const saturation = 0.8 + 0.2 * Math.sin(v * 2.0 + t);
    const lightnessFactor = (w4_rot + 3.0) / 6.0;
    const lightness = 0.3 + 0.5 * Math.abs(lightnessFactor) + (pulse * 0.1);
    
    color.setHSL(hue < 0 ? 1 + hue : hue, saturation, lightness);
    const globalColor = new THREE.Color(settings.color);
    color.lerp(globalColor, 0.5);
  },

  'quantum-crystals': (i, count, time, target, color, settings) => {
    const s = settings.crystal;
    const density = s.density;
    const flux = s.flux;
    const chaos = s.entropy;
    
    const talkingPulse = settings.isTalking ? Math.sin(time * 10) * 0.5 : 0;
    
    const ratio = i / count;
    const phi = Math.acos(-1 + 2 * ratio);
    const theta = Math.sqrt(count * Math.PI) * phi * density + time * (flux + talkingPulse);
    
    const pulse = Math.sin(time * 0.5 + ratio * 10) * 0.2 + 1 + talkingPulse;
    const noise = Math.sin(theta * 3) * Math.cos(phi * 5) * (chaos + talkingPulse);
    
    const x = (10 + noise) * Math.cos(theta) * Math.sin(phi) * pulse;
    const y = (10 + noise) * Math.sin(theta) * Math.sin(phi) * pulse;
    const z = (10 + noise) * Math.cos(phi) * pulse;
    
    const wave = Math.sin(ratio * 20 + time * 2);
    const s_x = x * Math.cos(wave) - z * Math.sin(wave);
    const s_z = x * Math.sin(wave) + z * Math.cos(wave);
    
    target.set(s_x * 3, y * 3, s_z * 3);
    
    // Red family hue
    const hue = ((ratio * 0.05 + time * 0.02) % 0.05);
    const brightness = 0.4 + Math.sin(ratio * 50 + time * 3) * 0.3;
    color.setHSL(hue, 0.9, brightness);
    const globalColor = new THREE.Color(settings.color);
    color.lerp(globalColor, 0.5);
  },

  'sphere': (i, count, time, target, color, settings) => {
    const s_sphere = settings.sphere;
    const r = 30;
    const phi = Math.acos(-1 + (2 * i) / count);
    const theta = Math.sqrt(count * Math.PI) * phi + time * 0.2 * s_sphere.frequency;
    
    const talkingPulse = settings.isTalking ? Math.sin(time * 20) * 2 : 0;
    const pulse = 1 + Math.sin(time * 2 + phi * 5) * 0.05 + (talkingPulse / 30);
    
    target.set(
      (r + talkingPulse) * Math.cos(theta) * Math.sin(phi) * pulse, 
      (r + talkingPulse) * Math.sin(theta) * Math.sin(phi) * pulse, 
      (r + talkingPulse) * Math.cos(phi) * pulse
    );
    
    // Subtle red variations
    const hue = ((phi * 0.02 + time * 0.01) % 0.03);
    color.setHSL(hue, 1.0, 0.5);
    const globalColor = new THREE.Color(settings.color);
    color.lerp(globalColor, 0.7);
  },

  'thinking': (i, count, time, target, color, settings) => {
    const s = settings.thinking;
    const chaos = s.chaos;
    const speed = s.speed;
    
    const norm = i / count;
    const t = time * speed;
    
    // Create a complex, multi-layered quantum cloud
    const layer = Math.floor(norm * 3);
    const layerNorm = (norm * 3) % 1.0;
    
    let x = 0, y = 0, z = 0;
    
    if (layer === 0) {
      // Core pulse
      const r = 15 + Math.sin(t * 2 + norm * 20) * 5;
      const phi = Math.acos(-1 + 2 * layerNorm);
      const theta = Math.sqrt(count/3 * Math.PI) * phi + t;
      x = r * Math.cos(theta) * Math.sin(phi);
      y = r * Math.sin(theta) * Math.sin(phi);
      z = r * Math.cos(phi);
    } else if (layer === 1) {
      // Swirling strands
      const r = 35 + Math.cos(t + norm * 5) * 10;
      const angle = layerNorm * Math.PI * 2 + t * 0.5;
      const height = (layerNorm - 0.5) * 60;
      x = r * Math.cos(angle);
      y = height + Math.sin(t + norm * 10) * 5;
      z = r * Math.sin(angle);
    } else {
      // Outer chaotic shell
      const r = 50 + Math.sin(t * 0.5 + norm * 30) * 15 * chaos;
      const phi = Math.acos(-1 + 2 * layerNorm);
      const theta = Math.sqrt(count/3 * Math.PI) * phi - t * 0.3;
      x = r * Math.cos(theta) * Math.sin(phi);
      y = r * Math.sin(theta) * Math.sin(phi);
      z = r * Math.cos(phi);
    }
    
    // Add jitter
    const jitter = (Math.random() - 0.5) * 2 * chaos;
    target.set(x + jitter, y + jitter, z + jitter);
    
    // Dynamic coloring - red family
    const baseColor = new THREE.Color(settings.color);
    const accentColor = new THREE.Color('#ffcccc'); // Light red/pink accent
    const pulse = (Math.sin(t * 3 + norm * 15) + 1) / 2;
    
    color.copy(baseColor).lerp(accentColor, pulse * 0.5);
  }
};
