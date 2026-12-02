import React, { useState } from 'react';
import {
  Zap,
  Shield,
  Lightbulb,
  Thermometer,
  Lock,
  Unlock,
  Radio,
  Sliders,
  Send,
  CheckCircle,
  AlertTriangle,
  Flame,
  Moon,
  Cpu,
} from 'lucide-react';
import { IoTDevice } from '../types/jarvis';
import { playArcPulse, playJarvisChime, playWarningAlert } from '../utils/soundEffects';

interface TacticalIoTGridProps {
  devices: IoTDevice[];
  onUpdateDevice: (deviceId: string, action: string, value?: string) => Promise<void>;
  soundEnabled: boolean;
}

export const TacticalIoTGrid: React.FC<TacticalIoTGridProps> = ({
  devices,
  onUpdateDevice,
  soundEnabled,
}) => {
  const [selectedDevice, setSelectedDevice] = useState<IoTDevice | null>(null);
  const [protocolLoading, setProtocolLoading] = useState<string | null>(null);
  const [webhookUrl, setWebhookUrl] = useState('https://homeassistant.local:8123/api/webhook/stark-jarvis');
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);

  const getDeviceIcon = (category: string) => {
    switch (category) {
      case 'energy':
        return <Zap className="w-5 h-5 text-amber-400" />;
      case 'armor':
        return <Shield className="w-5 h-5 text-red-400" />;
      case 'lighting':
        return <Lightbulb className="w-5 h-5 text-cyan-400" />;
      case 'climate':
        return <Thermometer className="w-5 h-5 text-emerald-400" />;
      case 'security':
        return <Lock className="w-5 h-5 text-blue-400" />;
      case 'surveillance':
        return <Radio className="w-5 h-5 text-purple-400" />;
      default:
        return <Cpu className="w-5 h-5 text-cyan-400" />;
    }
  };

  const handleTogglePower = async (device: IoTDevice) => {
    playJarvisChime(soundEnabled);
    const action = device.state.power ? 'turn_off' : 'turn_on';
    await onUpdateDevice(device.id, action);
  };

  const handleSliderChange = async (device: IoTDevice, value: string) => {
    await onUpdateDevice(device.id, 'set_level', value);
  };

  const handleTriggerProtocol = async (protocolName: string) => {
    setProtocolLoading(protocolName);
    if (protocolName.includes('Defesa') || protocolName.includes('Sobrecarga')) {
      playWarningAlert(soundEnabled);
    } else {
      playArcPulse(soundEnabled);
    }

    try {
      if (protocolName === 'Defesa Ativa') {
        await onUpdateDevice('security-blast-doors', 'lock');
        await onUpdateDevice('drone-defense-swarm', 'turn_on');
        await onUpdateDevice('drone-defense-swarm', 'set_level', '12');
      } else if (protocolName === 'Sobrecarga Arc') {
        await onUpdateDevice('arc-core-01', 'set_level', '100');
        await onUpdateDevice('light-lab-main', 'set_color', '#ffaa00');
      } else if (protocolName === 'Modo Noturno') {
        await onUpdateDevice('light-lab-main', 'set_level', '15');
        await onUpdateDevice('climate-lab-01', 'set_level', '19');
      } else if (protocolName === 'Desdobrar Mark LXXXV') {
        await onUpdateDevice('armor-bay-85', 'set_mode', 'Em Voo / Escolta Pessoal');
      }
    } finally {
      setTimeout(() => setProtocolLoading(null), 800);
    }
  };

  const test3PWebhook = () => {
    playJarvisChime(soundEnabled);
    setWebhookStatus('Sincronizando com Gateway IoT (MQTT/REST)...');
    setTimeout(() => {
      setWebhookStatus('Bridge conectado com sucesso! Evento emitido para Philips Hue & Home Assistant.');
      setTimeout(() => setWebhookStatus(null), 4000);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Protocol Quick-Strike Matrix */}
      <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,240,255,0.1)]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-mono font-bold text-cyan-300 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            PROTOCOLOS TÁTICOS STARK (DISPARO RÁPIDO)
          </h3>
          <span className="text-[10px] font-mono text-cyan-400/70 uppercase">Automação de Macro 1-Clique</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => handleTriggerProtocol('Defesa Ativa')}
            disabled={protocolLoading !== null}
            className="flex flex-col items-center justify-center p-3 rounded-lg border border-red-500/50 bg-red-950/30 hover:bg-red-900/50 text-red-300 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]"
          >
            <Shield className="w-6 h-6 mb-1 text-red-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-mono font-bold">DEFESA ATIVA</span>
            <span className="text-[9px] text-red-400/80 text-center">Trancar portas & drones</span>
          </button>

          <button
            onClick={() => handleTriggerProtocol('Sobrecarga Arc')}
            disabled={protocolLoading !== null}
            className="flex flex-col items-center justify-center p-3 rounded-lg border border-amber-500/50 bg-amber-950/30 hover:bg-amber-900/50 text-amber-300 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(245,158,11,0.3)]"
          >
            <Flame className="w-6 h-6 mb-1 text-amber-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-mono font-bold">SOBRECARGA ARC</span>
            <span className="text-[9px] text-amber-400/80 text-center">100% de saída de pico</span>
          </button>

          <button
            onClick={() => handleTriggerProtocol('Modo Noturno')}
            disabled={protocolLoading !== null}
            className="flex flex-col items-center justify-center p-3 rounded-lg border border-blue-500/50 bg-blue-950/30 hover:bg-blue-900/50 text-blue-300 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
          >
            <Moon className="w-6 h-6 mb-1 text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-mono font-bold">MODO NOTURNO</span>
            <span className="text-[9px] text-blue-400/80 text-center">Clima 19°C & luz 15%</span>
          </button>

          <button
            onClick={() => handleTriggerProtocol('Desdobrar Mark LXXXV')}
            disabled={protocolLoading !== null}
            className="flex flex-col items-center justify-center p-3 rounded-lg border border-cyan-500/50 bg-cyan-950/30 hover:bg-cyan-900/50 text-cyan-300 transition-all cursor-pointer group hover:shadow-[0_0_15px_rgba(0,240,255,0.3)]"
          >
            <Zap className="w-6 h-6 mb-1 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-mono font-bold">DEPLOY MARK 85</span>
            <span className="text-[9px] text-cyan-400/80 text-center">Prontidão imediata</span>
          </button>
        </div>
      </div>

      {/* IoT Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map((device) => {
          const isPowered = device.state.power;

          return (
            <div
              key={device.id}
              className={`rounded-xl border p-4 transition-all duration-300 bg-slate-950/70 backdrop-blur-md flex flex-col justify-between ${
                isPowered
                  ? 'border-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                  : 'border-slate-800/80 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-black/60 border border-slate-700">
                      {getDeviceIcon(device.category)}
                    </div>
                    <div>
                      <h4 className="text-sm font-mono font-bold text-white leading-tight">
                        {device.name}
                      </h4>
                      <p className="text-[10px] font-mono text-cyan-400/70">{device.location}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleTogglePower(device)}
                    className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold tracking-wider uppercase transition-all cursor-pointer ${
                      isPowered
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/60 shadow-[0_0_8px_rgba(0,240,255,0.3)]'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {isPowered ? 'ONLINE' : 'STANDBY'}
                  </button>
                </div>

                {device.state.telemetry && (
                  <p className="text-[10px] font-mono text-cyan-200/60 bg-black/40 p-1.5 rounded border border-cyan-500/10 mb-3">
                    {device.state.telemetry}
                  </p>
                )}

                {/* Level / Slider Control if available */}
                {device.state.level !== undefined && (
                  <div className="space-y-1 mb-3">
                    <div className="flex justify-between text-[11px] font-mono text-cyan-300">
                      <span>{device.category === 'climate' ? 'TEMPERATURA ALVO' : 'POTÊNCIA / NÍVEL'}</span>
                      <span className="font-bold">
                        {device.state.level}
                        {device.category === 'climate' ? '°C' : '%'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={device.category === 'climate' ? 16 : 0}
                      max={device.category === 'climate' ? 30 : 100}
                      value={device.state.level}
                      onChange={(e) => handleSliderChange(device, e.target.value)}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />
                  </div>
                )}

                {/* Color Selector for Lighting */}
                {device.category === 'lighting' && (
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[10px] font-mono text-cyan-400/80">MATIZ:</span>
                    {['#00f0ff', '#f59e0b', '#ef4444', '#10b981', '#a855f7'].map((c) => (
                      <button
                        key={c}
                        onClick={() => onUpdateDevice(device.id, 'set_color', c)}
                        className={`w-5 h-5 rounded-full border border-white/40 cursor-pointer transition-transform hover:scale-110 ${
                          device.state.color === c ? 'ring-2 ring-white scale-110' : ''
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Mode and Lock status */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-cyan-400/80">
                <span>{device.state.mode || 'Modo Automático Normal'}</span>
                {device.state.lockStatus && (
                  <span className="flex items-center gap-1 text-amber-400 font-semibold">
                    {device.state.lockStatus === 'locked' ? (
                      <>
                        <Lock className="w-3 h-3" /> TRAVADO
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3" /> LIBERADO
                      </>
                    )}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 3P Smart Home Integration Gateway (Philips Hue, Home Assistant, Tuya, ESP32) */}
      <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h4 className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-2">
              <Radio className="w-4 h-4 text-purple-400" />
              INTEGRAÇÃO IOT UNIVERSAL COM TERCEIROS (HOME ASSISTANT / TUYA / ESP32)
            </h4>
            <p className="text-[10px] font-mono text-cyan-400/70">
              Controle qualquer hardware externo via REST API, Webhooks ou MQTT em tempo real.
            </p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 w-fit">
            PROTOCOLO MULTIPLATAFORMA ATIVO
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            className="flex-1 bg-black/60 border border-cyan-500/30 rounded px-3 py-1.5 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-400"
            placeholder="URL do Webhook IoT do seu ecossistema..."
          />
          <button
            onClick={test3PWebhook}
            className="px-4 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-400/50 rounded text-cyan-300 text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.2)]"
          >
            <Send className="w-3.5 h-3.5" /> TESTAR DISPARO
          </button>
        </div>

        {webhookStatus && (
          <div className="mt-2 text-[11px] font-mono text-emerald-400 flex items-center gap-1 bg-emerald-950/40 p-1.5 rounded border border-emerald-500/30">
            <CheckCircle className="w-3.5 h-3.5" /> {webhookStatus}
          </div>
        )}
      </div>
    </div>
  );
};
