import React from 'react';
import { Activity, Compass, AlertCircle, CheckCircle2, TrendingUp, Sparkles, Wind } from 'lucide-react';
import { PredictiveContext } from '../types/jarvis';
import { playJarvisChime } from '../utils/soundEffects';

interface PredictiveContextPanelProps {
  context: PredictiveContext | null;
  onExecuteAction: (actionCode: string) => void;
  soundEnabled: boolean;
}

export const PredictiveContextPanel: React.FC<PredictiveContextPanelProps> = ({
  context,
  onExecuteAction,
  soundEnabled,
}) => {
  if (!context) {
    return (
      <div className="p-8 text-center font-mono text-cyan-400/60 animate-pulse">
        CALCULANDO MATRIZ PREDITIVA DE CONTEXTO...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Ambient Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono text-cyan-400/70 mb-1">CLIMA AMBIENTE</div>
          <div className="text-sm font-mono font-bold text-white flex items-center justify-center gap-1">
            <Wind className="w-3.5 h-3.5 text-cyan-400" />
            {context.ambientMetrics.temperature}
          </div>
          <div className="text-[9px] font-mono text-cyan-500/80 mt-0.5">Estabilidade Térmica</div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono text-cyan-400/70 mb-1">ATMOSFERA</div>
          <div className="text-sm font-mono font-bold text-white">
            {context.ambientMetrics.atmosphere.split(' / ')[0]}
          </div>
          <div className="text-[9px] font-mono text-emerald-400 mt-0.5">Purificação Hepa 100%</div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono text-cyan-400/70 mb-1">CARGA DA REDE ARC</div>
          <div className="text-sm font-mono font-bold text-amber-400 flex items-center justify-center gap-1">
            <Activity className="w-3.5 h-3.5" />
            {context.ambientMetrics.gridLoad.split(' ')[0]}
          </div>
          <div className="text-[9px] font-mono text-cyan-500/80 mt-0.5">Potência Nominal 3.4GW</div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-lg p-3 text-center">
          <div className="text-[10px] font-mono text-cyan-400/70 mb-1">PRONTIDÃO DO TRAJE</div>
          <div className="text-sm font-mono font-bold text-cyan-300">
            {context.ambientMetrics.armorReadiness}
          </div>
          <div className="text-[9px] font-mono text-emerald-400 mt-0.5">Mark LXXXV Calibrado</div>
        </div>

        <div className="bg-slate-950/80 border border-cyan-500/30 rounded-lg p-3 text-center col-span-2 sm:col-span-1">
          <div className="text-[10px] font-mono text-cyan-400/70 mb-1">ESCUDO QUÂNTICO</div>
          <div className="text-sm font-mono font-bold text-emerald-400 flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            ATIVO
          </div>
          <div className="text-[9px] font-mono text-cyan-500/80 mt-0.5">Kyber-1024 QKD</div>
        </div>
      </div>

      {/* Predictive Insights Cards */}
      <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-mono font-bold text-cyan-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            PREVISÕES CONTEXTUAIS EM TEMPO REAL (ANÁLISE DE PROBABILIDADE BAYESIANA)
          </h3>
          <span className="text-[10px] font-mono text-cyan-400/70">Taxa de Acurácia: 98.2%</span>
        </div>

        <div className="space-y-3">
          {context.predictions.map((pred) => {
            const urgencyColor =
              pred.urgency === 'high'
                ? 'border-red-500/50 bg-red-950/20 text-red-300'
                : pred.urgency === 'medium'
                ? 'border-amber-500/50 bg-amber-950/20 text-amber-300'
                : 'border-cyan-500/40 bg-cyan-950/20 text-cyan-300';

            return (
              <div
                key={pred.id}
                className={`border rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${urgencyColor}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-white">{pred.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 border border-white/20">
                      Confiança: {pred.confidence}%
                    </span>
                  </div>
                  <p className="text-xs font-mono text-cyan-200/90 leading-relaxed">
                    {pred.recommendation}
                  </p>
                </div>

                <button
                  onClick={() => {
                    playJarvisChime(soundEnabled);
                    onExecuteAction(pred.suggestedAction);
                  }}
                  className="px-3 py-1.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-200 text-xs font-mono font-bold whitespace-nowrap cursor-pointer transition-all self-start sm:self-center shadow-[0_0_10px_rgba(0,240,255,0.2)]"
                >
                  AUTORIZAR AÇÃO
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
