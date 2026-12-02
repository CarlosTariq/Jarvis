import React from 'react';
import { BrainCircuit, ThumbsUp, ThumbsDown, Award, TrendingUp, SlidersHorizontal, Sparkles } from 'lucide-react';
import { RLState } from '../types/jarvis';
import { playJarvisChime, playArcPulse } from '../utils/soundEffects';

interface ReinforcementLearningPanelProps {
  rlState: RLState;
  onSendFeedback: (rating: number, feedback: string) => Promise<void>;
  soundEnabled: boolean;
}

export const ReinforcementLearningPanel: React.FC<ReinforcementLearningPanelProps> = ({
  rlState,
  onSendFeedback,
  soundEnabled,
}) => {
  const handleReward = async (rating: number) => {
    if (rating > 0) {
      playJarvisChime(soundEnabled);
      await onSendFeedback(1, 'Reforço de Recompensa Positiva pelo Usuário');
    } else {
      playArcPulse(soundEnabled);
      await onSendFeedback(-1, 'Penalidade de Política e Calibração de Pesos');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-slate-950/80 border border-purple-500/40 rounded-xl p-4 shadow-[0_0_20px_rgba(168,85,247,0.15)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-950/80 border border-purple-400/50 text-purple-400">
            <BrainCircuit className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-mono font-bold text-white flex items-center gap-2">
              APRENDIZADO POR REFORÇO EM TEMPO REAL (RLHF + RLAIF HÍBRIDO)
              <span className="w-2 h-2 rounded-full bg-purple-400 inline-block animate-ping" />
            </h3>
            <p className="text-[11px] font-mono text-purple-300/80">
              Adaptação contínua da rede neural Jarvis às preferências do usuário: {rlState.policyVersion}
            </p>
          </div>
        </div>

        {/* Feedback Buttons to teach Jarvis */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-purple-300/70 mr-1">CALIBRAR IA:</span>
          <button
            onClick={() => handleReward(1)}
            className="px-3 py-1.5 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105"
            title="Dar Recompensa Positiva (Aumenta score de alinhamento)"
          >
            <ThumbsUp className="w-3.5 h-3.5" /> REFORÇAR +1
          </button>
          <button
            onClick={() => handleReward(-1)}
            className="px-3 py-1.5 rounded-lg bg-red-950/70 hover:bg-red-900 border border-red-500/50 text-red-300 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105"
            title="Corrigir IA (Ajusta pesos sinápticos)"
          >
            <ThumbsDown className="w-3.5 h-3.5" /> CORRIGIR -1
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between text-cyan-400/70 text-[11px] font-mono mb-2">
            <span>TAXA DE CONVERGÊNCIA DE RECOMPENSA</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-amber-400">{rlState.rewardScore}%</div>
          <div className="text-[9px] font-mono text-cyan-500/80 mt-1">
            Baseado em {rlState.totalInteractions} interações executadas
          </div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between text-cyan-400/70 text-[11px] font-mono mb-2">
            <span>ÍNDICE DE PLASTICIDADE NEURAL</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-purple-300">{rlState.plasticityIndex}</div>
          <div className="text-[9px] font-mono text-purple-400/80 mt-1">
            Flexibilidade de aprendizado dinâmico
          </div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
          <div className="flex items-center justify-between text-cyan-400/70 text-[11px] font-mono mb-2">
            <span>VELOCIDADE DE ADAPTAÇÃO</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-300">&lt; 140ms</div>
          <div className="text-[9px] font-mono text-emerald-400/80 mt-1">
            Otimização online por gradiente de política
          </div>
        </div>
      </div>

      {/* Evolution / Adaptation Log */}
      <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
        <h4 className="text-xs font-mono font-bold text-cyan-300 mb-3 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
          LOG DE AUTO-EVOLUÇÃO E ADAPTAÇÃO CONTÍNUA DO JARVIS
        </h4>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {rlState.adaptationLog.map((log, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded bg-black/60 border border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono gap-1"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                    log.rewardDelta >= 0
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                      : 'bg-red-950 text-red-300 border border-red-500/40'
                  }`}
                >
                  {log.rewardDelta >= 0 ? `+${log.rewardDelta}` : log.rewardDelta} Δ
                </span>
                <span className="text-white font-medium">{log.event}</span>
              </div>
              <div className="text-[10px] text-cyan-400/70 flex items-center gap-3">
                <span className="text-purple-300 font-mono">{log.adjustedParameter}</span>
                <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
