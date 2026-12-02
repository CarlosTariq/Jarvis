import React, { useEffect, useRef } from 'react';

interface ArcReactorCanvasProps {
  isSpeaking: boolean;
  isProcessing: boolean;
  powerLevel?: number; // 0 - 100
  onClick?: () => void;
}

export const ArcReactorCanvas: React.FC<ArcReactorCanvasProps> = ({
  isSpeaking,
  isProcessing,
  powerLevel = 88,
  onClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let angle1 = 0;
    let angle2 = 0;
    let angle3 = 0;
    let pulseVal = 0;
    let pulseSpeed = 0.04;

    const particles: Array<{ x: number; y: number; r: number; speed: number; angle: number; rad: number; alpha: number }> = [];
    for (let i = 0; i < 48; i++) {
      particles.push({
        x: 0,
        y: 0,
        r: Math.random() * 2 + 1,
        speed: 0.01 + Math.random() * 0.025,
        angle: Math.random() * Math.PI * 2,
        rad: 40 + Math.random() * 110,
        alpha: 0.2 + Math.random() * 0.7,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Adjust rotation speeds based on speaking or processing states
      const speedMultiplier = isSpeaking ? 2.5 : isProcessing ? 3.8 : 1.0;
      angle1 += 0.008 * speedMultiplier;
      angle2 -= 0.012 * speedMultiplier;
      angle3 += 0.005 * speedMultiplier;

      pulseVal += (isSpeaking || isProcessing ? pulseSpeed * 2.2 : pulseSpeed);
      const pulseSin = Math.sin(pulseVal);
      const glowIntensity = isSpeaking ? 0.95 : isProcessing ? 0.85 : 0.65;

      // Outer Glow Radial Gradient
      const maxRadius = Math.min(centerX, centerY) * 0.92;
      const bgGrad = ctx.createRadialGradient(centerX, centerY, 15, centerX, centerY, maxRadius);
      bgGrad.addColorStop(0, `rgba(0, 240, 255, ${0.25 * glowIntensity})`);
      bgGrad.addColorStop(0.5, `rgba(0, 180, 255, ${0.08 * glowIntensity})`);
      bgGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');

      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, maxRadius, 0, Math.PI * 2);
      ctx.fill();

      // Outer Ring with Segmented Ticks
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle1);

      ctx.strokeStyle = `rgba(0, 240, 255, ${0.4 + pulseSin * 0.2})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * 0.9, 0, Math.PI * 2);
      ctx.stroke();

      // Outer tick marks (60 ticks like a chronometer/reactor dial)
      const numTicks = 60;
      for (let i = 0; i < numTicks; i++) {
        const tickAngle = (i / numTicks) * Math.PI * 2;
        const isMajor = i % 5 === 0;
        const r1 = maxRadius * 0.9;
        const r2 = isMajor ? maxRadius * 0.82 : maxRadius * 0.86;

        ctx.strokeStyle = isMajor ? 'rgba(0, 240, 255, 0.9)' : 'rgba(0, 240, 255, 0.35)';
        ctx.lineWidth = isMajor ? 2.5 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(tickAngle) * r1, Math.sin(tickAngle) * r1);
        ctx.lineTo(Math.cos(tickAngle) * r2, Math.sin(tickAngle) * r2);
        ctx.stroke();
      }
      ctx.restore();

      // Secondary Mid Ring with 10 Arc Reactor Magnetic Coils
      const coilRadius = maxRadius * 0.68;
      const numCoils = 10;
      for (let i = 0; i < numCoils; i++) {
        const coilAngle = (i / numCoils) * Math.PI * 2 + angle2;
        const cx = centerX + Math.cos(coilAngle) * coilRadius;
        const cy = centerY + Math.sin(coilAngle) * coilRadius;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(coilAngle + Math.PI / 2);

        // Coil Block (Copper & Cyan energy block)
        const coilWidth = 14;
        const coilHeight = 22;

        const coilGrad = ctx.createLinearGradient(-coilWidth / 2, 0, coilWidth / 2, 0);
        coilGrad.addColorStop(0, '#f59e0b');
        coilGrad.addColorStop(0.5, '#38bdf8');
        coilGrad.addColorStop(1, '#f59e0b');

        ctx.fillStyle = coilGrad;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 12 * glowIntensity;
        ctx.fillRect(-coilWidth / 2, -coilHeight / 2, coilWidth, coilHeight);

        // Wire wraps inside coil
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        for (let w = -coilHeight / 2 + 4; w < coilHeight / 2; w += 4) {
          ctx.beginPath();
          ctx.moveTo(-coilWidth / 2, w);
          ctx.lineTo(coilWidth / 2, w);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Middle Concentric Ring with Dotted Matrix
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle3);

      ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Orbiting Particles (Energy sparks)
      particles.forEach((p) => {
        p.angle += p.speed * speedMultiplier;
        const px = centerX + Math.cos(p.angle) * p.rad;
        const py = centerY + Math.sin(p.angle) * p.rad;

        ctx.fillStyle = `rgba(0, 240, 255, ${p.alpha * glowIntensity})`;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Inner Core: Triangular / Tri-blade Magnetic Confinement Core
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-angle1 * 1.5);

      const innerTriRadius = maxRadius * 0.38;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 18 * glowIntensity;

      ctx.beginPath();
      for (let t = 0; t < 3; t++) {
        const triAngle = (t / 3) * Math.PI * 2;
        const tx = Math.cos(triAngle) * innerTriRadius;
        const ty = Math.sin(triAngle) * innerTriRadius;
        if (t === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Deep Center Arc Reactor Light Heart
      const heartRadius = maxRadius * (0.2 + (pulseSin * 0.03));
      const coreGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, heartRadius);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.35, '#a5f3fc');
      coreGrad.addColorStop(0.75, '#00f0ff');
      coreGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');

      ctx.fillStyle = coreGrad;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 28 * glowIntensity;
      ctx.beginPath();
      ctx.arc(centerX, centerY, heartRadius, 0, Math.PI * 2);
      ctx.fill();

      // Telemetry Overlay in Center
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;
      ctx.fillText(`${powerLevel}%`, centerX, centerY - 2);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.font = '8px Rajdhani, monospace';
      ctx.fillText('ARC CORE', centerX, centerY + 10);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isSpeaking, isProcessing, powerLevel]);

  return (
    <div
      onClick={onClick}
      className="relative flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-95 group"
      title="Núcleo do Reator Arc - Clique para pulsar diagnóstico"
    >
      <canvas
        ref={canvasRef}
        width={340}
        height={340}
        className="w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] drop-shadow-[0_0_25px_rgba(0,240,255,0.45)]"
      />
      <div className="absolute -bottom-2 text-center pointer-events-none">
        <span className="text-[10px] font-mono tracking-widest text-cyan-400/80 bg-black/60 px-2 py-0.5 rounded border border-cyan-500/30 uppercase">
          {isSpeaking ? '● TRANSMITINDO ÁUDIO' : isProcessing ? '▲ PROCESSANDO REDE NEURAL' : '◆ NÚCLEO ESTÁVEL'}
        </span>
      </div>
    </div>
  );
};
