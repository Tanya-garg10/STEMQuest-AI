import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Lightbulb,
  Power,
  RotateCcw,
  Save,
  Zap,
} from 'lucide-react';
import { ASSETS } from '../data/content';
import { Language, StemProgress, ViewId } from '../types';
import { SafeImage } from './AvatarArt';
import { LabSwitcher } from './LabSwitcher';

type WireMaterial = 'copper' | 'graphite' | 'rubber';

interface CircuitBuilderProps {
  language: Language;
  progress: StemProgress;
  onLogExperiment: (entry: {
    subject: 'circuits';
    title: string;
    summary: string;
    metrics: string;
    milestones?: Partial<StemProgress['circuitMilestones']>;
  }) => void;
  onNavigate: (view: ViewId) => void;
  onAskNova: (question: string) => void;
}

const MATERIAL_INFO: Record<
  WireMaterial,
  { name: { en: string; hi: string }; resistance: number; conducts: boolean; color: string; desc: { en: string; hi: string } }
> = {
  copper: {
    name: { en: 'Copper (Conductor)', hi: 'तांबा (सुचालक)' },
    resistance: 1,
    conducts: true,
    color: '#F59E0B',
    desc: { en: 'Lets electrons zip smoothly around the loop.', hi: 'इलेक्ट्रॉनों को बहुत आसानी से बहने देता है।' },
  },
  graphite: {
    name: { en: 'Graphite (Resistor)', hi: 'ग्रेफाइट (मध्यम प्रतिरोध)' },
    resistance: 8,
    conducts: true,
    color: '#94A3B8',
    desc: { en: 'Conducts electricity, but slows it down noticeably.', hi: 'बिजली बहाता है लेकिन गति धीमी कर देता है।' },
  },
  rubber: {
    name: { en: 'Rubber (Insulator)', hi: 'रबर (कुचालक)' },
    resistance: Infinity,
    conducts: false,
    color: '#64748B',
    desc: { en: 'Blocks electric current completely for safety.', hi: 'सुरक्षा के लिए करंट को पूरी तरह रोक देता है।' },
  },
};

export const CircuitBuilder: React.FC<CircuitBuilderProps> = ({
  language,
  progress,
  onLogExperiment,
  onNavigate,
  onAskNova,
}) => {
  const hi = language === 'hi';

  // Interactive circuit state: start disconnected so kids actively snap it together!
  const [wireA, setWireA] = useState(true); // Battery(+) -> Switch
  const [wireB, setWireB] = useState(false); // Switch -> Bulb
  const [wireC, setWireC] = useState(false); // Bulb -> Battery(-)
  const [switchOn, setSwitchOn] = useState(false);
  const [batteryCount, setBatteryCount] = useState<1 | 2>(1);
  const [bulbCount, setBulbCount] = useState<1 | 2>(1);
  const [material, setMaterial] = useState<WireMaterial>('copper');
  const [showHint, setShowHint] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');

  const circuit = useMemo(() => {
    const allWiresConnected = wireA && wireB && wireC;
    const mat = MATERIAL_INFO[material];
    const voltage = batteryCount * 1.5; // 1.5V or 3.0V
    const bulbResistance = bulbCount * 5; // 5Ω per bulb in series
    const totalResistance = mat.conducts ? mat.resistance + bulbResistance : Infinity;
    const isComplete = allWiresConnected && switchOn && mat.conducts;
    const current = isComplete ? voltage / totalResistance : 0; // Amps
    const brightness = isComplete ? Math.min(1, current / 0.45) : 0;

    let reason = '';
    if (!allWiresConnected) {
      const missing: string[] = [];
      if (!wireA) missing.push(hi ? 'तार A' : 'Wire A');
      if (!wireB) missing.push(hi ? 'तार B' : 'Wire B');
      if (!wireC) missing.push(hi ? 'तार C' : 'Wire C');
      reason = hi
        ? `खुला सर्किट: अभी ${missing.join(', ')} जुड़ा नहीं है।`
        : `Open circuit: Connect ${missing.join(', ')} to close the loop.`;
    } else if (!switchOn) {
      reason = hi
        ? 'स्विच बंद (OFF) है — रास्ता खोलने के लिए स्विच दबाएँ।'
        : 'Switch is OFF — flip the switch ON to close the bridge.';
    } else if (!mat.conducts) {
      reason = hi
        ? 'रबर एक कुचालक (Insulator) है — यह करंट को रोक देता है।'
        : 'Rubber is an insulator — it blocks electrons from flowing.';
    } else {
      reason = hi
        ? 'पूरा सर्किट सक्रिय! इलेक्ट्रॉन बैटरी से बल्ब तक बह रहे हैं।'
        : 'Closed loop active! Electric current is powering the bulb.';
    }

    return {
      allWiresConnected,
      isComplete,
      voltage,
      totalResistance,
      current,
      brightness,
      reason,
      mat,
    };
  }, [wireA, wireB, wireC, switchOn, batteryCount, bulbCount, material, hi]);

  const handleLog = () => {
    const milestones: Partial<StemProgress['circuitMilestones']> = {};
    if (circuit.isComplete && material === 'copper') {
      milestones.litSingleBulb = true;
    }
    if (circuit.allWiresConnected && switchOn && material === 'rubber') {
      milestones.testedInsulator = true;
    }
    if (circuit.isComplete && bulbCount === 2 && batteryCount === 2) {
      milestones.litSeriesHighVoltage = true;
    }

    onLogExperiment({
      subject: 'circuits',
      title: circuit.isComplete
        ? hi
          ? `बल्ब रोशन (${batteryCount} बैटरी)`
          : `Lit Circuit (${batteryCount}× Battery)`
        : hi
        ? `सर्किट जाँच (${MATERIAL_INFO[material].name.hi})`
        : `Circuit Test (${MATERIAL_INFO[material].name.en})`,
      summary: circuit.reason,
      metrics: `${circuit.voltage.toFixed(1)} V · ${circuit.current.toFixed(2)} A · ${
        Number.isFinite(circuit.totalResistance) ? `${circuit.totalResistance} Ω` : '∞ Ω'
      }`,
      milestones,
    });

    setSavedMessage(
      hi
        ? 'प्रयोग पासपोर्ट में सहेजा गया!'
        : 'Experiment saved to your Learning Passport!'
    );
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const resetLab = () => {
    setWireA(true);
    setWireB(false);
    setWireC(false);
    setSwitchOn(false);
    setBatteryCount(1);
    setBulbCount(1);
    setMaterial('copper');
    setSavedMessage('');
  };

  const connectAllDemo = () => {
    setWireA(true);
    setWireB(true);
    setWireC(true);
    setMaterial('copper');
    setSwitchOn(true);
  };

  const wireStroke = (connected: boolean) =>
    connected ? circuit.mat.color : 'rgba(148,163,184,0.35)';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Lab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-amber-700">
            {hi ? 'इंटरैक्टिव विद्युत सिमुलेशन' : 'Interactive Electricity Simulation'}
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900">
            {hi ? 'सर्किट बिल्डर लैब' : 'Circuit Builder'}
          </h1>
        </div>
        <LabSwitcher activeLab="circuits" language={language} onNavigate={onNavigate} />
      </div>

      {/* Mission hint line */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-950">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {hi
              ? 'लक्ष्य: तीनों तार जोड़ें, स्विच ON करें और बल्ब जलाकर प्रयोग सहेजें।'
              : 'Goal: Connect Wire A, B, and C, flip the Switch ON, and light up the bulb!'}
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className={progress.circuitMilestones.litSingleBulb ? 'text-emerald-700' : 'text-slate-600'}>
            {progress.circuitMilestones.litSingleBulb ? '✓' : '○'} {hi ? 'बल्ब जलाएँ' : 'Light Bulb'}
          </span>
          <span className={progress.circuitMilestones.testedInsulator ? 'text-emerald-700' : 'text-slate-600'}>
            {progress.circuitMilestones.testedInsulator ? '✓' : '○'} {hi ? 'रबर टेस्ट' : 'Test Insulator'}
          </span>
        </div>
      </div>

      {/* Main 2-Zone Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Stage */}
        <div className="lg:col-span-8 bg-[#0f172a] rounded-3xl border border-slate-800 p-5 sm:p-6 flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 relative z-10">
            <div className="flex items-center gap-2 text-sm font-semibold">
              {circuit.isComplete ? (
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <Lightbulb className="w-4 h-4 fill-amber-300" />
                  {hi ? 'चालू · बल्ब जल रहा है' : 'CLOSED LOOP · BULB LIT'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <AlertTriangle className="w-4 h-4 text-slate-400" />
                  {hi ? 'बंद नहीं · करंट रुका है' : 'OPEN LOOP · NO CURRENT'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-sky-200">
              <span>{circuit.voltage.toFixed(1)} V</span>
              <span>·</span>
              <span>{circuit.current.toFixed(2)} A</span>
              <span>·</span>
              <span>
                {Number.isFinite(circuit.totalResistance) ? `${circuit.totalResistance} Ω` : '∞ Ω'}
              </span>
            </div>
          </div>

          {/* Interactive SVG Breadboard */}
          <div className="relative rounded-2xl bg-[#111c36] border border-slate-700/80 cosmic-grid p-2 sm:p-4">
            <svg
              viewBox="0 0 680 370"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive electrical circuit board with battery, wires, switch, and bulb"
            >
              <defs>
                <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.95 * circuit.brightness} />
                  <stop offset="45%" stopColor="#FACC15" stopOpacity={0.45 * circuit.brightness} />
                  <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Wire A: Battery (+) top-left to Switch top-center-right */}
              <g
                className="cursor-pointer"
                onClick={() => setWireA((v) => !v)}
                role="button"
                tabIndex={0}
                aria-label="Toggle Wire A connection"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setWireA((v) => !v);
                  }
                }}
              >
                <path
                  d="M150 110 L315 110"
                  fill="none"
                  stroke="transparent"
                  strokeWidth="36"
                />
                <path
                  d="M150 110 L315 110"
                  fill="none"
                  stroke={wireStroke(wireA)}
                  strokeWidth={wireA ? '10' : '6'}
                  strokeDasharray={wireA ? undefined : '10 10'}
                  strokeLinecap="round"
                />
                {circuit.isComplete && wireA && (
                  <path
                    d="M150 110 L315 110"
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth="4"
                    strokeDasharray="6 26"
                    strokeLinecap="round"
                    className={circuit.current > 0.2 ? 'animate-electron-flow' : 'animate-electron-slow'}
                  />
                )}
                <rect x="192" y="64" width="84" height="28" rx="14" fill={wireA ? '#1E293B' : '#334155'} stroke={wireA ? circuit.mat.color : '#64748B'} strokeWidth="1.5" />
                <text x="234" y="82" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">
                  {wireA ? (hi ? 'तार A ✓' : 'Wire A ✓') : (hi ? '+ तार A' : '+ Wire A')}
                </text>
              </g>

              {/* Wire B: Switch right to Bulb top/right */}
              <g
                className="cursor-pointer"
                onClick={() => setWireB((v) => !v)}
                role="button"
                tabIndex={0}
                aria-label="Toggle Wire B connection"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setWireB((v) => !v);
                  }
                }}
              >
                <path
                  d="M425 110 L555 110 L555 215"
                  fill="none"
                  stroke="transparent"
                  strokeWidth="36"
                />
                <path
                  d="M425 110 L555 110 L555 215"
                  fill="none"
                  stroke={wireStroke(wireB)}
                  strokeWidth={wireB ? '10' : '6'}
                  strokeDasharray={wireB ? undefined : '10 10'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {circuit.isComplete && wireB && (
                  <path
                    d="M425 110 L555 110 L555 215"
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth="4"
                    strokeDasharray="6 26"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={circuit.current > 0.2 ? 'animate-electron-flow' : 'animate-electron-slow'}
                  />
                )}
                <rect x="448" y="64" width="84" height="28" rx="14" fill={wireB ? '#1E293B' : '#334155'} stroke={wireB ? circuit.mat.color : '#64748B'} strokeWidth="1.5" />
                <text x="490" y="82" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">
                  {wireB ? (hi ? 'तार B ✓' : 'Wire B ✓') : (hi ? '+ तार B' : '+ Wire B')}
                </text>
              </g>

              {/* Wire C: Bulb bottom to Battery (-) */}
              <g
                className="cursor-pointer"
                onClick={() => setWireC((v) => !v)}
                role="button"
                tabIndex={0}
                aria-label="Toggle Wire C connection"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setWireC((v) => !v);
                  }
                }}
              >
                <path
                  d="M555 280 L150 280 L150 245"
                  fill="none"
                  stroke="transparent"
                  strokeWidth="36"
                />
                <path
                  d="M555 280 L150 280 L150 245"
                  fill="none"
                  stroke={wireStroke(wireC)}
                  strokeWidth={wireC ? '10' : '6'}
                  strokeDasharray={wireC ? undefined : '10 10'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {circuit.isComplete && wireC && (
                  <path
                    d="M555 280 L150 280 L150 245"
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth="4"
                    strokeDasharray="6 26"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={circuit.current > 0.2 ? 'animate-electron-flow' : 'animate-electron-slow'}
                  />
                )}
                <rect x="310" y="302" width="90" height="28" rx="14" fill={wireC ? '#1E293B' : '#334155'} stroke={wireC ? circuit.mat.color : '#64748B'} strokeWidth="1.5" />
                <text x="355" y="320" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">
                  {wireC ? (hi ? 'तार C ✓' : 'Wire C ✓') : (hi ? '+ तार C' : '+ Wire C')}
                </text>
              </g>

              {/* Connection Terminal Sockets */}
              <circle cx="150" cy="110" r="8" fill={wireA ? '#FDE047' : '#475569'} stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="315" cy="110" r="8" fill={wireA ? '#FDE047' : '#475569'} stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="425" cy="110" r="8" fill={wireB ? '#FDE047' : '#475569'} stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="555" cy="215" r="8" fill={wireB ? '#FDE047' : '#475569'} stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="555" cy="280" r="8" fill={wireC ? '#FDE047' : '#475569'} stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="150" cy="245" r="8" fill={wireC ? '#FDE047' : '#475569'} stroke="#FFFFFF" strokeWidth="2" />

              {/* Battery Component */}
              <g transform="translate(88, 120)">
                <rect x="18" y="-12" width="26" height="12" rx="4" fill="#F59E0B" />
                <rect x="0" y="0" width="62" height="124" rx="14" fill="#6D28D9" stroke="#C4B5FD" strokeWidth="2.5" />
                <rect x="6" y="18" width="50" height="44" rx="8" fill="#1E1B4B" />
                <text x="31" y="38" textAnchor="middle" fill="#FDE047" fontSize="14" fontWeight="700">
                  {circuit.voltage.toFixed(1)}V
                </text>
                <text x="31" y="54" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="600">
                  {batteryCount === 2 ? '2× AA' : '1× AA'}
                </text>
                <text x="31" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="700">
                  +
                </text>
                <text x="31" y="114" textAnchor="middle" fill="#CBD5E1" fontSize="22" fontWeight="700">
                  −
                </text>
                <text x="31" y="148" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="600">
                  {hi ? 'बैटरी' : 'Battery'}
                </text>
              </g>

              {/* Interactive Switch Component */}
              <g
                transform="translate(315, 86)"
                className="cursor-pointer"
                onClick={() => setSwitchOn((v) => !v)}
                role="switch"
                aria-checked={switchOn}
                tabIndex={0}
                aria-label="Toggle circuit switch"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSwitchOn((v) => !v);
                  }
                }}
              >
                <rect x="-8" y="-12" width="126" height="70" rx="14" fill="transparent" />
                <rect x="6" y="34" width="98" height="14" rx="7" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
                {/* Lever arm */}
                <line
                  x1="12"
                  y1="24"
                  x2={switchOn ? '98' : '82'}
                  y2={switchOn ? '24' : '-12'}
                  stroke={switchOn ? '#34D399' : '#FB7185'}
                  strokeWidth="7"
                  strokeLinecap="round"
                  style={{ transition: 'all 0.18s ease' }}
                />
                <circle cx="12" cy="24" r="6" fill="#F8FAFC" />
                <circle cx="98" cy="24" r="6" fill={switchOn ? '#34D399' : '#94A3B8'} />
                <text x="55" y="72" textAnchor="middle" fill={switchOn ? '#6EE7B7' : '#FDA4AF'} fontSize="13" fontWeight="700">
                  {switchOn ? (hi ? 'स्विच ON' : 'Switch ON') : (hi ? 'स्विच OFF' : 'Switch OFF')}
                </text>
              </g>

              {/* Bulb(s) */}
              {bulbCount === 1 ? (
                <g transform="translate(555, 232)">
                  {circuit.isComplete && <circle cx="0" cy="-16" r={62 + circuit.brightness * 36} fill="url(#bulbGlow)" />}
                  <rect x="-18" y="20" width="36" height="32" rx="6" fill="#64748B" stroke="#CBD5E1" strokeWidth="2" />
                  <circle
                    cx="0"
                    cy="-12"
                    r="38"
                    fill={circuit.isComplete ? `rgba(254, 240, 138, ${0.45 + circuit.brightness * 0.55})` : 'rgba(148,163,184,0.18)'}
                    stroke={circuit.isComplete ? '#FACC15' : '#94A3B8'}
                    strokeWidth="3"
                  />
                  {/* Filament */}
                  <path
                    d="M-10 18 L-10 -6 L-4 -14 L0 -6 L4 -14 L10 -6 L10 18"
                    fill="none"
                    stroke={circuit.isComplete ? '#FFFFFF' : '#64748B'}
                    strokeWidth={circuit.isComplete ? '3.5' : '2.5'}
                    strokeLinejoin="round"
                  />
                  <text x="0" y="76" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="600">
                    {hi ? 'बल्ब' : 'Bulb'}
                  </text>
                </g>
              ) : (
                <>
                  {[
                    { y: 196, label: 'B1' },
                    { y: 256, label: 'B2' },
                  ].map((b) => (
                    <g key={b.label} transform={`translate(555, ${b.y})`}>
                      {circuit.isComplete && <circle cx="0" cy="0" r={42 + circuit.brightness * 22} fill="url(#bulbGlow)" />}
                      <circle
                        cx="0"
                        cy="0"
                        r="24"
                        fill={circuit.isComplete ? `rgba(254, 240, 138, ${0.35 + circuit.brightness * 0.6})` : 'rgba(148,163,184,0.18)'}
                        stroke={circuit.isComplete ? '#FACC15' : '#94A3B8'}
                        strokeWidth="2.5"
                      />
                      <text x="0" y="5" textAnchor="middle" fill={circuit.isComplete ? '#78350F' : '#CBD5E1'} fontSize="12" fontWeight="700">
                        {b.label}
                      </text>
                    </g>
                  ))}
                  <text x="555" y="308" textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="600">
                    {hi ? '2 बल्ब (सीरीज़)' : '2 Bulbs (Series)'}
                  </text>
                </>
              )}

              {/* Bottom Explanation Caption */}
              <text x="340" y="358" textAnchor="middle" fill="#94A3B8" fontSize="12">
                {hi
                  ? 'बल्ब जलाने के लिए सीधे तार A, B, C या स्विच पर क्लिक करें'
                  : 'Click directly on Wire A, B, C, or the Switch lever to connect your circuit'}
              </text>
            </svg>
          </div>

          <p className="mt-4 text-sm text-indigo-100 leading-relaxed">{circuit.reason}</p>
        </div>

        {/* Control & Concept Deck */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 flex-1">
            <h2 className="font-display font-bold text-xl text-slate-900">
              {hi ? 'सर्किट नियंत्रण' : 'Circuit Controls'}
            </h2>

            {/* Switch Toggle Button */}
            <button
              type="button"
              onClick={() => setSwitchOn((v) => !v)}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                switchOn
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>
                {switchOn
                  ? hi
                    ? 'स्विच: चालू (ON)'
                    : 'Switch: ON (Closed)'
                  : hi
                  ? 'स्विच: बंद (OFF)'
                  : 'Switch: OFF (Open)'}
              </span>
            </button>

            {/* Wire Toggles */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'तार कनेक्ट करें' : 'Wire Connections'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: hi ? 'तार A' : 'Wire A', active: wireA, toggle: () => setWireA((v) => !v) },
                  { label: hi ? 'तार B' : 'Wire B', active: wireB, toggle: () => setWireB((v) => !v) },
                  { label: hi ? 'तार C' : 'Wire C', active: wireC, toggle: () => setWireC((v) => !v) },
                ].map((w) => (
                  <button
                    key={w.label}
                    type="button"
                    onClick={w.toggle}
                    aria-pressed={w.active}
                    className={`py-2.5 px-2 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      w.active
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {w.active ? '✓ ' : '+ '}
                    {w.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Battery Voltage & Bulb Count */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  {hi ? 'बैटरी' : 'Batteries'}
                </div>
                <div className="flex p-1 rounded-xl bg-slate-100 gap-1">
                  {([1, 2] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setBatteryCount(cnt)}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                        batteryCount === cnt ? 'bg-white text-violet-800 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {cnt * 1.5}V
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  {hi ? 'बल्ब संख्या' : 'Bulbs (Series)'}
                </div>
                <div className="flex p-1 rounded-xl bg-slate-100 gap-1">
                  {([1, 2] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setBulbCount(cnt)}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                        bulbCount === cnt ? 'bg-white text-violet-800 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {cnt} {hi ? 'बल्ब' : cnt === 1 ? 'Bulb' : 'Bulbs'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Material Picker */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'तार की सामग्री' : 'Wire Material'}
              </div>
              <div className="space-y-2">
                {(['copper', 'graphite', 'rubber'] as WireMaterial[]).map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => setMaterial(mat)}
                    aria-pressed={material === mat}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-xs transition-all cursor-pointer ${
                      material === mat
                        ? 'border-violet-600 bg-violet-50 text-violet-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-bold">{MATERIAL_INFO[mat].name[language]}</div>
                    <div className="text-slate-500 mt-0.5">{MATERIAL_INFO[mat].desc[language]}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleLog}
                className="w-full py-3 px-4 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{hi ? 'प्रयोग सहेजें (Save Result)' : 'Save Experiment Result'}</span>
              </button>

              {savedMessage && (
                <div className="text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{savedMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={connectAllDemo}
                  className="py-2.5 px-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs cursor-pointer"
                >
                  {hi ? 'तुरंत जोड़ें' : 'Auto-Connect'}
                </button>
                <button
                  type="button"
                  onClick={resetLab}
                  className="py-2.5 px-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {hi ? 'रीसेट' : 'Reset'}
                </button>
              </div>
            </div>
          </div>

          {/* Nova Hint Box */}
          <div className="bg-gradient-to-br from-violet-50 to-sky-50 rounded-3xl border border-violet-200 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-white shadow-sm">
                <SafeImage src={ASSETS.novaMascot} alt="Nova" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <div className="font-display font-bold text-sm text-slate-900">
                  {hi ? 'Nova का संकेत' : 'Nova’s Hint'}
                </div>
                <div className="text-xs text-slate-600 font-mono">I = V ÷ R</div>
              </div>
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="text-xs font-bold text-violet-700 hover:underline cursor-pointer whitespace-nowrap"
              >
                {showHint ? (hi ? 'छुपाएँ' : 'Hide') : (hi ? 'संकेत लें' : 'Show Hint')}
              </button>
            </div>
            {showHint && (
              <p className="text-xs text-slate-700 leading-relaxed">
                {hi
                  ? 'बिजली को एक पूरा गोलाकार रास्ता चाहिए। जब तीनों तार (A, B, C) तांबे के हों और स्विच ON हो, तब इलेक्ट्रॉन बैटरी के (+) से बल्ब में जाकर (−) पर लौटते हैं।'
                  : 'Electricity needs a complete loop to flow! Connect Wire A, B, and C with Copper (or Graphite) and flip the switch ON. Try swapping to Rubber to see how safety insulation works!'}
              </p>
            )}
            <button
              type="button"
              onClick={() =>
                onAskNova(
                  hi
                    ? 'सर्किट में बल्ब क्यों जलता है और स्विच बंद करने पर क्यों बुझ जाता है?'
                    : 'Why does the bulb light up only when the circuit loop is closed and the switch is on?'
                )
              }
              className="w-full py-2 px-3 rounded-xl bg-white border border-violet-200 hover:bg-violet-50 text-violet-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{hi ? 'Nova से और पूछें' : 'Ask Nova About Circuits'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
