import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sliders } from 'lucide-react';
import { OrbSettings, OrbType } from '../types';

interface OrbControlsProps {
  settings: OrbSettings;
  onChange: (settings: OrbSettings) => void;
}

export const OrbControls: React.FC<OrbControlsProps> = ({ settings, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const updateGlobal = <K extends keyof OrbSettings>(key: K, value: OrbSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const updateOrbSetting = (orb: OrbType, key: string, value: number) => {
    const orbKey = getOrbKey(orb);
    if (!orbKey) return;
    
    onChange({
      ...settings,
      [orbKey]: {
        ...(settings[orbKey as keyof OrbSettings] as object),
        [key]: value
      }
    });
  };

  const getOrbKey = (orb: OrbType): string | undefined => {
    switch (orb) {
      case '4d-flow': return 'flow';
      case 'quantum-crystals': return 'crystal';
      case 'sphere': return 'sphere';
      case 'thinking': return 'thinking';
      default: return undefined;
    }
  };

  const renderOrbSettings = () => {
    switch (settings.currentOrb) {
      case 'sphere':
        return (
          <>
            <ControlGroup label="Frequency" value={settings.sphere.frequency} min={0.1} max={3.0} step={0.1} onChange={(v) => updateOrbSetting('sphere', 'frequency', v)} unit="x" />
            <ControlGroup label="Glow" value={settings.sphere.glow} min={0} max={5.0} step={0.1} onChange={(v) => updateOrbSetting('sphere', 'glow', v)} />
          </>
        );
      case '4d-flow':
        return (
          <>
            <ControlGroup label="Hyper Scale" value={settings.flow.hyperScale} min={0} max={180} step={1} onChange={(v) => updateOrbSetting('4d-flow', 'hyperScale', v)} />
            <ControlGroup label="Flow Rate" value={settings.flow.flowRate} min={0.05} max={1.0} step={0.05} onChange={(v) => updateOrbSetting('4d-flow', 'flowRate', v)} />
            <ControlGroup label="Manifold Twist" value={settings.flow.twist} min={0} max={10} step={0.1} onChange={(v) => updateOrbSetting('4d-flow', 'twist', v)} />
            <ControlGroup label="Torus Thickness" value={settings.flow.thickness} min={0.1} max={2.0} step={0.1} onChange={(v) => updateOrbSetting('4d-flow', 'thickness', v)} />
            <ControlGroup label="Quantum Fluctuation" value={settings.flow.fluctuation} min={0} max={2.0} step={0.1} onChange={(v) => updateOrbSetting('4d-flow', 'fluctuation', v)} />
          </>
        );
      case 'quantum-crystals':
        return (
          <>
            <ControlGroup label="Quantum Density" value={settings.crystal.density} min={1} max={10} step={1} onChange={(v) => updateOrbSetting('quantum-crystals', 'density', v)} />
            <ControlGroup label="Flux Intensity" value={settings.crystal.flux} min={0.1} max={5.0} step={0.1} onChange={(v) => updateOrbSetting('quantum-crystals', 'flux', v)} />
            <ControlGroup label="Entropy" value={settings.crystal.entropy} min={0} max={2.0} step={0.1} onChange={(v) => updateOrbSetting('quantum-crystals', 'entropy', v)} />
          </>
        );
    }
  };

  return (
    <div className="fixed top-6 left-6 z-50">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center w-12 h-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-all shadow-xl"
        >
          <Sliders size={20} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, x: -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              className="absolute top-0 left-16 w-72 p-5 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar"
            >
              {/* Global Settings */}
              <div className="space-y-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-black border-b border-white/5 pb-2">Global Settings</h3>
                
                <div className="space-y-3">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Particle Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={settings.color}
                      onChange={(e) => updateGlobal('color', e.target.value)}
                      className="w-8 h-8 rounded-lg bg-transparent border-none cursor-pointer"
                    />
                    <span className="text-xs font-mono text-white/60">{settings.color.toUpperCase()}</span>
                  </div>
                </div>

                <ControlGroup 
                  label="Particle Size" 
                  value={settings.particleSize} 
                  min={0.05} 
                  max={1.0} 
                  step={0.05} 
                  onChange={(v) => updateGlobal('particleSize', v)} 
                />
              </div>

              {/* Orb Specific Settings */}
              <div className="space-y-4 pt-2">
                <h3 className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-black border-b border-white/5 pb-2">
                  {settings.currentOrb.replace('-', ' ')} Settings
                </h3>
                {renderOrbSettings()}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

interface ControlGroupProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  unit?: string;
}

const ControlGroup: React.FC<ControlGroupProps> = ({ label, value, min, max, step, onChange, unit = '' }) => (
  <div className="space-y-3">
    <div className="flex justify-between items-center">
      <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold">{label}</label>
      <span className="text-[10px] font-mono text-white/60">{value.toFixed(label.includes('Size') ? 2 : 1)}{unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
    />
  </div>
);
