import React, { useState } from 'react';
import { ShieldCheck, Lock, RefreshCw, Key, ShieldAlert, Cpu, CheckCircle } from 'lucide-react';
import { QuantumState } from '../types/jarvis';
import { playJarvisChime, playArcPulse } from '../utils/soundEffects';

interface QuantumCryptoPanelProps {
  quantumState: QuantumState;
  onRotateKeys: () => Promise<void>;
  soundEnabled: boolean;
}

export const QuantumCryptoPanel: React.FC<QuantumCryptoPanelProps> = ({
  quantumState,
  onRotateKeys,
  soundEnabled,
}) => {
  const [rotating, setRotating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleRotate = async () => {
    setRotating(true);
    playArcPulse(soundEnabled);
    try {
      await onRotateKeys();
      playJarvisChime(soundEnabled);
      setMessage('Canal QKD recalibrado. 1024 novas chaves criptográficas pós-quânticas sintetizadas.');
      setTimeout(() => setMessage(null), 4000);
    } finally {
      setRotating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-slate-950/80 border border-emerald-500/40 rounded-xl p-4 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-400/50 text-emerald-400">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-mono font-bold text-white flex items-center gap-2">
              BLINDAGEM DE CRIPTOGRAFIA PÓS-QUÂNTICA (PQC)
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-ping" />
            </h3>
            <p className="text-[11px] font-mono text-emerald-400/80">
              Protocolo Híbrido NIST Categoria 5: Kyber-1024 + Dilithium-5 + Stark QKD
            </p>
          </div>
        </div>

        <button
          onClick={handleRotate}
          disabled={rotating}
          className="px-4 py-2 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-400/60 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${rotating ? 'animate-spin' : ''}`} />
          {rotating ? 'EMARANHANDO FÓTONS...' : 'ROTACIONAR CHAVES QKD'}
        </button>
      </div>

      {message && (
        <div className="p-2.5 rounded bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          {message}
        </div>
      )}

      {/* Quantum Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between text-cyan-400/70 text-[11px] font-mono mb-2">
            <span>ENTROPIA QUÂNTICA QKD</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-mono font-bold text-cyan-300">
            {quantumState.qkdEntropyRate}%
          </div>
          <div className="text-[9px] font-mono text-cyan-500/80 mt-1">Emaranhamento EPR Fóton-Laser</div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between text-cyan-400/70 text-[11px] font-mono mb-2">
            <span>DIMENSÃO DO RETICULADO</span>
            <Lock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-mono font-bold text-amber-300">
            {quantumState.latticeDimension} L-Dim
          </div>
          <div className="text-[9px] font-mono text-amber-500/80 mt-1">Resistente a Algoritmo de Shor</div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between text-cyan-400/70 text-[11px] font-mono mb-2">
            <span>CHAVES EXECUTADAS</span>
            <Key className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-mono font-bold text-emerald-300">
            {quantumState.keysExchanged.toLocaleString()}
          </div>
          <div className="text-[9px] font-mono text-emerald-500/80 mt-1">Rotação Cíclica a Cada 15s</div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between text-cyan-400/70 text-[11px] font-mono mb-2">
            <span>FIREWALL STARK DEFENSE</span>
            <ShieldAlert className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-mono font-bold text-blue-300">
            {quantumState.starkShieldFirewall}
          </div>
          <div className="text-[9px] font-mono text-blue-500/80 mt-1">Zero Vulnerabilidades Detectadas</div>
        </div>
      </div>

      {/* Visual Lattice Matrix Simulation */}
      <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
        <h4 className="text-xs font-mono font-bold text-cyan-300 mb-3 flex items-center gap-2">
          MATRIZ DE RETICULADOS CRIPTOGRÁFICOS EM TEMPO REAL (TOPOLOGIA LWE)
        </h4>
        <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5 p-3 bg-black/80 rounded border border-cyan-500/20 font-mono text-[9px] text-cyan-400/80 overflow-hidden">
          {Array.from({ length: 32 }).map((_, i) => (
            <div
              key={i}
              className={`p-1 text-center rounded border transition-colors ${
                i % 4 === 0
                  ? 'border-emerald-500/60 text-emerald-300 bg-emerald-950/40'
                  : i % 3 === 0
                  ? 'border-cyan-500/40 text-cyan-300 bg-cyan-950/30'
                  : 'border-slate-800 text-slate-500'
              }`}
            >
              0x{((i * 37 + 101) % 256).toString(16).toUpperCase().padStart(2, '0')}
            </div>
          ))}
        </div>
        <div className="mt-2 text-[10px] font-mono text-cyan-400/70 flex justify-between">
          <span>Último Handshake Quântico: {new Date(quantumState.lastHandshake).toLocaleTimeString()}</span>
          <span className="text-emerald-400">Canal Seguro: 100% Imune a Eavesdropping</span>
        </div>
      </div>
    </div>
  );
};
