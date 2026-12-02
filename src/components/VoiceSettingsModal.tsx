import React, { useEffect, useState } from 'react';
import { Volume2, X, Play, Sliders, Check } from 'lucide-react';
import { JarvisVoiceConfig, getAvailableVoices, speakJarvis } from '../utils/jarvisVoice';
import { playJarvisChime } from '../utils/soundEffects';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: JarvisVoiceConfig;
  onChangeConfig: (newConfig: JarvisVoiceConfig) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onChangeConfig,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const updateVoices = () => {
      const v = getAvailableVoices();
      setVoices(v);
    };
    updateVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  if (!isOpen) return null;

  const handleTestVoice = () => {
    playJarvisChime(config.soundSfx);
    speakJarvis(
      'Sistemas de voz calibrados com sucesso, senhor. J.A.R.V.I.S. ao seu inteiro dispor.',
      config,
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-slate-950 border border-cyan-500/50 rounded-2xl shadow-[0_0_35px_rgba(0,240,255,0.25)] p-6 overflow-hidden">
        {/* Top header */}
        <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-cyan-400" />
            <h3 className="font-mono text-base font-bold text-white tracking-wider">
              CONFIGURAÇÃO DE VOZ E MODULAÇÃO JARVIS
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Language and Voice Engine */}
          <div>
            <label className="block text-xs font-mono text-cyan-300 font-semibold mb-1">
              VOZ SINTETIZADA DO SISTEMA
            </label>
            <select
              value={config.voiceURI || ''}
              onChange={(e) => onChangeConfig({ ...config, voiceURI: e.target.value })}
              className="w-full bg-black/80 border border-cyan-500/40 rounded-lg px-3 py-2 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="">-- Padrão Jarvis Automático --</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Pitch Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono text-cyan-300 mb-1">
              <span>TOM / PITCH DA VOZ (GRAVE &harr; AGUDO)</span>
              <span className="font-bold">{config.pitch.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.4"
              step="0.05"
              value={config.pitch}
              onChange={(e) => onChangeConfig({ ...config, pitch: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          {/* Rate Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono text-cyan-300 mb-1">
              <span>VELOCIDADE / CADÊNCIA</span>
              <span className="font-bold">{config.rate.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.75"
              max="1.5"
              step="0.05"
              value={config.rate}
              onChange={(e) => onChangeConfig({ ...config, rate: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>

          {/* Toggles */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="flex items-center justify-between text-xs font-mono text-cyan-200 cursor-pointer p-2 rounded bg-black/40 hover:bg-slate-900 border border-cyan-500/20">
              <span>Resposta por Voz Automática (TTS)</span>
              <input
                type="checkbox"
                checked={config.autoSpeak}
                onChange={(e) => onChangeConfig({ ...config, autoSpeak: e.target.checked })}
                className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between text-xs font-mono text-cyan-200 cursor-pointer p-2 rounded bg-black/40 hover:bg-slate-900 border border-cyan-500/20">
              <span>Efeitos Sonoros do Reator Arc & HUD (SFX)</span>
              <input
                type="checkbox"
                checked={config.soundSfx}
                onChange={(e) => onChangeConfig({ ...config, soundSfx: e.target.checked })}
                className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-cyan-500/30">
          <button
            onClick={handleTestVoice}
            className="px-4 py-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-400/50 rounded-lg text-cyan-300 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.2)]"
          >
            <Play className="w-3.5 h-3.5" /> TESTAR VOZ DO JARVIS
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-[0_0_15px_rgba(0,240,255,0.4)]"
          >
            CONFIRMAR
          </button>
        </div>
      </div>
    </div>
  );
};
