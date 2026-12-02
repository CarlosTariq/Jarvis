import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, RefreshCw, Crosshair, ShieldCheck, Zap, Layers, Sparkles } from 'lucide-react';
import { IoTDevice } from '../types/jarvis';
import { playTacticalScan, playJarvisChime } from '../utils/soundEffects';

interface HolographicAROverlayProps {
  devices: IoTDevice[];
  onSelectDevice: (device: IoTDevice) => void;
  soundEnabled: boolean;
}

export const HolographicAROverlay: React.FC<HolographicAROverlayProps> = ({
  devices,
  onSelectDevice,
  soundEnabled,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [arTargetPos, setArTargetPos] = useState({ x: 50, y: 50 });
  const [scanProgress, setScanProgress] = useState(0);

  const startCamera = async () => {
    try {
      setCameraError(null);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playErr: any) {
          // Ignore AbortError when switching or pausing stream
          if (playErr.name !== 'AbortError') {
            console.warn('Video play warning:', playErr);
          }
        }
        setCameraActive(true);
        playTacticalScan(soundEnabled);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        // Operation aborted by device or stream restart; ignore
        return;
      }
      console.warn('Camera AR unavailable:', err);
      setCameraError(
        'Câmera indisponível ou permissão negada. O modo de simulação holográfica espacial 3D está ativo.',
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const toggleCameraFacing = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  useEffect(() => {
    if (cameraActive) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [facingMode]);

  // Scanning animation timer
  useEffect(() => {
    const interval = setInterval(() => {
      setScanProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 60);
    return () => clearInterval(interval);
  }, []);

  const handleViewportClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setArTargetPos({ x, y });
    playJarvisChime(soundEnabled);
  };

  return (
    <div
      onClick={handleViewportClick}
      className="relative w-full h-[420px] sm:h-[500px] md:h-[600px] rounded-xl overflow-hidden border border-cyan-500/40 bg-black/90 shadow-[0_0_35px_rgba(0,240,255,0.2)] select-none"
    >
      {/* Background Video Stream for Real AR */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
          cameraActive ? 'opacity-70 filter contrast-125 saturate-150' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Fallback Holographic Spatial Grid when Camera is Off or Simulated */}
      {!cameraActive && (
        <div className="absolute inset-0 bg-radial from-cyan-950/40 via-slate-950 to-black overflow-hidden flex items-center justify-center">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 240, 255, 0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.25) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
              perspective: '600px',
              transform: 'rotateX(45deg) translateY(-20px)',
            }}
          />
          <div className="text-center z-10 px-4">
            <Layers className="w-12 h-12 text-cyan-400 mx-auto mb-2 animate-pulse" />
            <h3 className="font-mono text-cyan-300 font-bold text-lg tracking-wider">
              REALIDADE AUMENTADA ESPACIAL STARK
            </h3>
            <p className="text-xs text-cyan-400/70 max-w-md mx-auto mt-1">
              {cameraError || 'Câmera em standby. Ative para sobrepor o HUD holográfico no ambiente físico.'}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                startCamera();
              }}
              className="mt-4 px-4 py-1.5 text-xs font-mono font-semibold tracking-wider text-cyan-300 bg-cyan-950/80 hover:bg-cyan-800/80 border border-cyan-400/50 rounded shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all cursor-pointer flex items-center gap-2 mx-auto"
            >
              <Camera className="w-4 h-4" /> ATIVAR CÂMERA DO DISPOSITIVO
            </button>
          </div>
        </div>
      )}

      {/* Holographic AR HUD Elements (Always Overlaid) */}
      <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
        {/* Top HUD Bar */}
        <div className="flex items-center justify-between text-[11px] font-mono tracking-widest text-cyan-400/90 bg-black/40 backdrop-blur-xs p-2 rounded border border-cyan-500/20">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-bold text-white">AR HUD MARK VII</span>
            <span className="text-cyan-500/60">|</span>
            <span className="hidden sm:inline">SAT: LOCKED (99.8%)</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-amber-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> CRIPTOGRAFIA QUÂNTICA ATIVA
            </span>
            <span className="text-cyan-300">FPS: 60.0</span>
          </div>
        </div>

        {/* Dynamic Holographic Scan Line */}
        <div
          className="absolute left-0 right-0 h-0.5 bg-cyan-400 shadow-[0_0_15px_#00f0ff] opacity-60 transition-all pointer-events-none"
          style={{ top: `${scanProgress}%` }}
        />

        {/* Tactical Corner Brackets (Iron Man Helmet Style) */}
        <div className="absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-cyan-400/80 pointer-events-none" />
        <div className="absolute top-8 right-8 w-12 h-12 border-t-2 border-r-2 border-cyan-400/80 pointer-events-none" />
        <div className="absolute bottom-14 left-8 w-12 h-12 border-b-2 border-l-2 border-cyan-400/80 pointer-events-none" />
        <div className="absolute bottom-14 right-8 w-12 h-12 border-b-2 border-r-2 border-cyan-400/80 pointer-events-none" />

        {/* Dynamic Interactive AR Target Reticle */}
        <div
          className="absolute pointer-events-none transition-all duration-300 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: `${arTargetPos.x}%`, top: `${arTargetPos.y}%` }}
        >
          <div className="w-24 h-24 rounded-full border border-cyan-400/60 animate-spin border-dashed flex items-center justify-center">
            <div className="w-16 h-16 rounded-full border-2 border-cyan-300 flex items-center justify-center">
              <Crosshair className="w-6 h-6 text-cyan-200 animate-pulse" />
            </div>
          </div>
          <div className="absolute left-14 top-0 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded border border-cyan-400/50 text-[10px] font-mono text-cyan-300 whitespace-nowrap shadow-lg">
            <div>ALVO LOCK: X:{arTargetPos.x} Y:{arTargetPos.y}</div>
            <div className="text-amber-400 text-[9px]">DISTÂNCIA ESTIMADA: 2.4m</div>
            <div className="text-white text-[9px] font-semibold">VARREDURA DE ESPECTRO OK</div>
          </div>
        </div>

        {/* Virtual 3D Spatial Anchors for IoT Devices */}
        <div className="absolute inset-0 pointer-events-auto">
          {devices.slice(0, 4).map((dev, idx) => {
            // Anchor coordinates based on index for AR layout
            const coords = [
              { x: '18%', y: '28%' },
              { x: '78%', y: '26%' },
              { x: '24%', y: '68%' },
              { x: '74%', y: '65%' },
            ][idx] || { x: '50%', y: '50%' };

            return (
              <div
                key={dev.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDevice(dev);
                  playJarvisChime(soundEnabled);
                }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                style={{ left: coords.x, top: coords.y }}
              >
                <div className="relative flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full border-2 border-cyan-400/80 bg-cyan-950/80 backdrop-blur-md flex items-center justify-center group-hover:scale-125 transition-transform shadow-[0_0_15px_rgba(0,240,255,0.6)]">
                    <Zap className="w-4 h-4 text-cyan-300 animate-pulse" />
                  </div>
                  <div className="bg-black/85 backdrop-blur-md px-2 py-1 rounded border border-cyan-500/40 text-[10px] font-mono text-left group-hover:border-cyan-300 transition-colors shadow-md">
                    <div className="text-cyan-300 font-bold flex items-center gap-1">
                      {dev.name.split(' - ')[0]}
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                    </div>
                    <div className="text-cyan-400/80 text-[9px]">
                      {dev.state.level ? `Nível: ${dev.state.level}%` : dev.status.toUpperCase()} | {dev.location}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom AR Control Bar */}
        <div className="relative z-20 flex items-center justify-between text-xs font-mono bg-black/60 backdrop-blur-md p-2 rounded-lg border border-cyan-500/30 pointer-events-auto">
          <div className="flex items-center gap-2">
            {cameraActive ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  stopCamera();
                }}
                className="px-2.5 py-1 rounded bg-red-950/80 border border-red-500/50 text-red-300 hover:bg-red-900 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <CameraOff className="w-3.5 h-3.5" /> DESATIVAR CÂMERA
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startCamera();
                }}
                className="px-2.5 py-1 rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-800 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" /> ATIVAR MODO AR CÂMERA
              </button>
            )}

            {cameraActive && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCameraFacing();
                }}
                className="px-2 py-1 rounded bg-slate-800/80 border border-slate-600/50 text-cyan-300 hover:bg-slate-700 text-[11px] flex items-center gap-1 cursor-pointer"
                title="Alternar Câmera Frontal / Traseira"
              >
                <RefreshCw className="w-3.5 h-3.5" /> {facingMode === 'environment' ? 'TRASEIRA' : 'FRONTAL'}
              </button>
            )}
          </div>

          <div className="text-cyan-400/80 text-[11px] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Toque em qualquer ponto para calibrar o retículo de mira AR</span>
          </div>
        </div>
      </div>
    </div>
  );
};
