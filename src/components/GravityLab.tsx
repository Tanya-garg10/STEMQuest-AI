import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, CheckCircle2, Globe, Play, RotateCcw } from 'lucide-react';
import { ASSETS } from '../data/content';
import { Language, StemProgress, ViewId } from '../types';
import { SafeImage } from './AvatarArt';
import { LabSwitcher } from './LabSwitcher';

type PlanetId = 'earth' | 'moon' | 'mars' | 'custom';

interface GravityLabProps {
  language: Language;
  progress: StemProgress;
  onLogExperiment: (entry: {
    subject: 'gravity';
    title: string;
    summary: string;
    metrics: string;
    milestones?: Partial<StemProgress['gravityMilestones']>;
  }) => void;
  onNavigate: (view: ViewId) => void;
  onAskNova: (question: string) => void;
}

const PLANETS: Array<{
  id: PlanetId;
  name: { en: string; hi: string };
  gravity: number;
  skyGrad: string;
  groundColor: string;
  objectColor: string;
}> = [
  {
    id: 'earth',
    name: { en: 'Earth', hi: 'पृथ्वी' },
    gravity: 9.81,
    skyGrad: 'from-sky-900 via-blue-800 to-cyan-700',
    groundColor: '#15803d',
    objectColor: '#facc15',
  },
  {
    id: 'moon',
    name: { en: 'Moon', hi: 'चंद्रमा' },
    gravity: 1.62,
    skyGrad: 'from-slate-950 via-indigo-950 to-slate-800',
    groundColor: '#94a3b8',
    objectColor: '#38bdf8',
  },
  {
    id: 'mars',
    name: { en: 'Mars', hi: 'मंगल' },
    gravity: 3.72,
    skyGrad: 'from-stone-950 via-orange-950 to-amber-900',
    groundColor: '#c2410c',
    objectColor: '#fde047',
  },
];

interface TrialRecord {
  id: string;
  world: string;
  mass: number;
  height: number;
  g: number;
  time: number;
  speed: number;
  vacuum: boolean;
}

export const GravityLab: React.FC<GravityLabProps> = ({
  language,
  progress,
  onLogExperiment,
  onNavigate,
  onAskNova,
}) => {
  const hi = language === 'hi';

  const [planet, setPlanet] = useState<PlanetId>('earth');
  const [gravity, setGravity] = useState<number>(9.81);
  const [mass, setMass] = useState<number>(5);
  const [height, setHeight] = useState<number>(20);
  const [compareMode, setCompareMode] = useState(false);
  const [vacuumMode, setVacuumMode] = useState(true);

  // Live animation state
  const [isDropping, setIsDropping] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [dropProgressMain, setDropProgressMain] = useState(0); // 0 to 1
  const [dropProgressFeather, setDropProgressFeather] = useState(0); // 0 to 1
  const [finished, setFinished] = useState(false);
  const [trials, setTrials] = useState<TrialRecord[]>([]);
  const rafRef = useRef<number | null>(null);

  const activePlanet = useMemo(
    () => PLANETS.find((p) => p.id === planet) || PLANETS[0],
    [planet]
  );

  // Exact physics formulas (no air drag for main object)
  const theory = useMemo(() => {
    const fallTime = Math.sqrt((2 * height) / gravity); // t = √(2h/g)
    const impactSpeed = gravity * fallTime; // v = g * t = √(2gh)
    const potentialEnergy = mass * gravity * height; // PE = mgh
    // Feather with light air drag takes ~2.1x longer unless in vacuum or on Moon
    const featherHasAir = compareMode && !vacuumMode && planet !== 'moon';
    const featherTime = featherHasAir ? fallTime * 2.1 : fallTime;
    return { fallTime, impactSpeed, potentialEnergy, featherTime, featherHasAir };
  }, [height, gravity, mass, compareMode, vacuumMode, planet]);

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => () => stopAnim(), []);

  const selectPreset = (id: PlanetId) => {
    stopAnim();
    setIsDropping(false);
    setFinished(false);
    setElapsed(0);
    setDropProgressMain(0);
    setDropProgressFeather(0);
    setPlanet(id);
    const p = PLANETS.find((item) => item.id === id);
    if (p) setGravity(p.gravity);
  };

  const resetDrop = () => {
    stopAnim();
    setIsDropping(false);
    setFinished(false);
    setElapsed(0);
    setDropProgressMain(0);
    setDropProgressFeather(0);
  };

  const startDrop = () => {
    stopAnim();
    setIsDropping(true);
    setFinished(false);
    setElapsed(0);
    setDropProgressMain(0);
    setDropProgressFeather(0);

    // Visual time scaling so long Moon drops feel snappy and readable (1x to 1.6x real feel)
    const visualDurationMs = Math.min(4800, Math.max(1200, theory.featherTime * 900));
    const totalSimTime = theory.featherTime;
    const startTs = performance.now();

    const step = (now: number) => {
      const ratio = Math.min(1, (now - startTs) / visualDurationMs);
      const simT = ratio * totalSimTime;
      setElapsed(Math.min(simT, theory.fallTime));

      // Main object kinematics: y = 0.5 * g * t^2
      const mainDist = 0.5 * gravity * Math.min(simT, theory.fallTime) ** 2;
      setDropProgressMain(Math.min(1, mainDist / height));

      // Feather kinematics
      if (compareMode) {
        if (!theory.featherHasAir) {
          setDropProgressFeather(Math.min(1, mainDist / height));
        } else {
          const fRatio = Math.min(1, simT / theory.featherTime);
          setDropProgressFeather(fRatio);
        }
      }

      if (ratio < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setIsDropping(false);
        setFinished(true);
        setElapsed(theory.fallTime);

        const worldLabel =
          planet === 'custom'
            ? hi
              ? `कस्टम (${gravity.toFixed(2)})`
              : `Custom (${gravity.toFixed(2)})`
            : activePlanet.name[language];

        const record: TrialRecord = {
          id: `t-${Date.now()}`,
          world: worldLabel,
          mass,
          height,
          g: gravity,
          time: theory.fallTime,
          speed: theory.impactSpeed,
          vacuum: vacuumMode || planet === 'moon',
        };
        setTrials((prev) => [record, ...prev].slice(0, 5));

        onLogExperiment({
          subject: 'gravity',
          title: hi
            ? `${worldLabel} पर ड्रॉप (${height}m)`
            : `${worldLabel} Drop (${height}m)`,
          summary:
            compareMode && (vacuumMode || planet === 'moon')
              ? hi
                ? 'वैक्यूम में भारी गेंद और पंख एक साथ ज़मीन पर पहुँचे!'
                : 'In a vacuum, heavy ball and feather landed at the exact same moment!'
              : hi
              ? `वस्तु ${theory.fallTime.toFixed(2)} सेकंड में ${theory.impactSpeed.toFixed(1)} m/s गति से गिरी।`
              : `Object landed in ${theory.fallTime.toFixed(2)} s at ${theory.impactSpeed.toFixed(1)} m/s.`,
          metrics: `g = ${gravity.toFixed(2)} m/s² · m = ${mass} kg · t = ${theory.fallTime.toFixed(2)} s · v = ${theory.impactSpeed.toFixed(1)} m/s`,
          milestones: {
            droppedOnEarth: planet === 'earth' ? true : undefined,
            droppedOnMoon: planet === 'moon' ? true : undefined,
            droppedOnMars: planet === 'mars' ? true : undefined,
            comparedVacuum: compareMode && (vacuumMode || planet === 'moon') ? true : undefined,
          },
        });
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const liveSpeed = Math.min(theory.impactSpeed, gravity * elapsed);
  const liveHeight = Math.max(0, height - 0.5 * gravity * elapsed ** 2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-sky-700">
            {hi ? 'इंटरैक्टिव भौतिकी ड्रॉप प्रयोग' : 'Interactive Free-Fall Physics Simulation'}
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900">
            {hi ? 'गुरुत्वाकर्षण लैब' : 'Gravity Lab'}
          </h1>
        </div>
        <LabSwitcher activeLab="gravity" language={language} onNavigate={onNavigate} />
      </div>

      {/* Mission progress strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-sm text-sky-950">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-sky-600 shrink-0" />
          <span>
            {hi
              ? 'लक्ष्य: चंद्रमा (1.62 m/s²) पर वस्तु गिराएँ और वैक्यूम में तुलना करके देखें।'
              : 'Goal: Drop an object on the Moon and test Compare Mode in a Vacuum!'}
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className={progress.gravityMilestones.droppedOnMoon ? 'text-emerald-700' : 'text-slate-600'}>
            {progress.gravityMilestones.droppedOnMoon ? '✓' : '○'} {hi ? 'चंद्रमा टेस्ट' : 'Moon Drop'}
          </span>
          <span className={progress.gravityMilestones.comparedVacuum ? 'text-emerald-700' : 'text-slate-600'}>
            {progress.gravityMilestones.comparedVacuum ? '✓' : '○'} {hi ? 'वैक्यूम तुलना' : 'Vacuum Compare'}
          </span>
        </div>
      </div>

      {/* Main Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Drop Tower Stage */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className={`relative rounded-3xl bg-gradient-to-b ${activePlanet.skyGrad} text-white border border-slate-700 p-6 min-h-[440px] flex flex-col justify-between overflow-hidden shadow-lg`}>
            {/* Top live readouts */}
            <div className="flex flex-wrap items-center justify-between gap-3 z-10">
              <div className="font-display font-bold text-lg">
                {planet === 'custom' ? (hi ? 'कस्टम ग्रह' : 'Custom World') : activePlanet.name[language]} ·{' '}
                <span className="font-mono text-amber-300 tabular-nums">g = {gravity.toFixed(2)} m/s²</span>
              </div>
              <div className="text-xs font-mono tabular-nums text-sky-200 flex items-center gap-3">
                <span>h = {liveHeight.toFixed(1)} m</span>
                <span>·</span>
                <span>t = {elapsed.toFixed(2)} s</span>
                <span>·</span>
                <span>v = {liveSpeed.toFixed(1)} m/s</span>
              </div>
            </div>

            {/* Visual Drop Column */}
            <div className="relative flex-1 my-4 mx-auto w-full max-w-md border-x border-white/15 rounded-t-xl">
              {/* Height ruler ticks */}
              {[1, 0.75, 0.5, 0.25, 0].map((tick) => (
                <div
                  key={tick}
                  className="absolute left-0 right-0 flex items-center pointer-events-none"
                  style={{ top: `${(1 - tick) * 100}%` }}
                >
                  <div className="w-3 border-t border-white/40" />
                  <span className="ml-1.5 text-[11px] font-mono tabular-nums text-white/65">
                    {Math.round(tick * height)}m
                  </span>
                  <div className="flex-1 border-t border-dashed border-white/10 ml-2" />
                </div>
              ))}

              {/* Main Heavy Ball */}
              <div
                className="absolute flex flex-col items-center transition-none"
                style={{
                  left: compareMode ? '36%' : '50%',
                  top: `${dropProgressMain * 84}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                <div
                  className="rounded-full shadow-lg border-2 border-white/60 flex items-center justify-center font-mono font-bold text-[11px] text-slate-900"
                  style={{
                    width: `${Math.min(54, Math.max(30, 26 + mass * 0.55))}px`,
                    height: `${Math.min(54, Math.max(30, 26 + mass * 0.55))}px`,
                    backgroundColor: activePlanet.objectColor,
                  }}
                >
                  {mass}kg
                </div>
              </div>

              {/* Feather (Comparison Mode) */}
              {compareMode && (
                <div
                  className="absolute flex flex-col items-center"
                  style={{
                    left: '68%',
                    top: `${dropProgressFeather * 86}%`,
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="w-11 h-11 rounded-full bg-white/15 border border-sky-200/70 flex items-center justify-center text-sky-100 text-xs font-semibold">
                    0.01kg
                  </div>
                  <span className="text-[10px] text-sky-100 mt-1">
                    {hi ? 'पंख' : 'Feather'}
                  </span>
                </div>
              )}
            </div>

            {/* Planet Ground */}
            <div
              className="h-12 -mx-6 -mb-6 px-6 flex items-center justify-between text-xs font-semibold text-white/95"
              style={{ backgroundColor: activePlanet.groundColor }}
            >
              <span>
                {finished
                  ? compareMode && (vacuumMode || planet === 'moon')
                    ? hi
                      ? 'दोनों वस्तुएँ बिल्कुल एक ही समय पर ज़मीन से टकराईं!'
                      : 'Both landed together! Mass doesn’t change free-fall time in vacuum.'
                    : hi
                    ? `लैंडिंग पूरी! अंतिम गति: ${theory.impactSpeed.toFixed(2)} m/s`
                    : `Touchdown! Impact speed: ${theory.impactSpeed.toFixed(2)} m/s`
                  : isDropping
                  ? hi
                    ? 'वस्तु गिर रही है...'
                    : 'Falling under gravity...'
                  : hi
                  ? 'प्रयोग शुरू करने के लिए Drop Object दबाएँ'
                  : 'Press Drop Object to measure real fall time'}
              </span>
              <span className="font-mono tabular-nums">
                {vacuumMode || planet === 'moon' ? 'VACUUM' : 'AIR'}
              </span>
            </div>
          </div>

          {/* Live Calculated Results Strip */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'गिरने का समय (t)' : 'Fall Time (t)'}
              </div>
              <div className="font-mono font-bold text-2xl tabular-nums text-sky-700 mt-1">
                {theory.fallTime.toFixed(2)} <span className="text-xs text-slate-400">s</span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5">√(2h / g)</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'टकराव गति (v)' : 'Impact Speed (v)'}
              </div>
              <div className="font-mono font-bold text-2xl tabular-nums text-violet-700 mt-1">
                {theory.impactSpeed.toFixed(1)} <span className="text-xs text-slate-400">m/s</span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5">g × t</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'ऊर्जा (PE)' : 'Potential Energy'}
              </div>
              <div className="font-mono font-bold text-2xl tabular-nums text-amber-600 mt-1">
                {Math.round(theory.potentialEnergy)} <span className="text-xs text-slate-400">J</span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5">m × g × h</div>
            </div>
          </div>
        </div>

        {/* Control Deck */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 flex-1">
            <h2 className="font-display font-bold text-xl text-slate-900">
              {hi ? 'प्रयोग पैरामीटर' : 'Experiment Controls'}
            </h2>

            {/* Planet Presets */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'ग्रह चुनें (Gravity Preset)' : 'Choose World Gravity'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PLANETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPreset(p.id)}
                    className={`py-3 px-2 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                      planet === p.id
                        ? 'border-sky-600 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                    }`}
                  >
                    <div className="font-bold text-sm">{p.name[language]}</div>
                    <div className="text-xs font-mono tabular-nums text-slate-500">
                      {p.gravity} m/s²
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="grav-slider">{hi ? 'गुरुत्वाकर्षण (g)' : 'Gravity (g)'}</label>
                  <span className="font-mono tabular-nums text-sky-700">{gravity.toFixed(2)} m/s²</span>
                </div>
                <input
                  id="grav-slider"
                  type="range"
                  min={1.0}
                  max={25.0}
                  step={0.1}
                  value={gravity}
                  onChange={(e) => {
                    setPlanet('custom');
                    setGravity(Number(e.target.value));
                    resetDrop();
                  }}
                  className="stem-slider w-full"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="height-slider">{hi ? 'ऊँचाई (h)' : 'Drop Height (h)'}</label>
                  <span className="font-mono tabular-nums text-violet-700">{height} m</span>
                </div>
                <input
                  id="height-slider"
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={height}
                  onChange={(e) => {
                    setHeight(Number(e.target.value));
                    resetDrop();
                  }}
                  className="stem-slider w-full"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="mass-slider">{hi ? 'वस्तु का द्रव्यमान (m)' : 'Object Mass (m)'}</label>
                  <span className="font-mono tabular-nums text-amber-700">{mass} kg</span>
                </div>
                <input
                  id="mass-slider"
                  type="range"
                  min={1}
                  max={50}
                  step={1}
                  value={mass}
                  onChange={(e) => {
                    setMass(Number(e.target.value));
                    resetDrop();
                  }}
                  className="stem-slider w-full"
                />
              </div>
            </div>

            {/* Compare & Vacuum Toggles */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  {hi ? 'पंख से तुलना करें' : 'Compare with Feather'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCompareMode((v) => !v);
                    resetDrop();
                  }}
                  aria-pressed={compareMode}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    compareMode ? 'bg-violet-700 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {compareMode ? (hi ? 'चालू' : 'ON') : (hi ? 'बंद' : 'OFF')}
                </button>
              </div>

              {compareMode && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVacuumMode(true);
                      resetDrop();
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      vacuumMode ? 'bg-sky-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    {hi ? 'वैक्यूम (हवा नहीं)' : 'Vacuum (No Air)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVacuumMode(false);
                      resetDrop();
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      !vacuumMode ? 'bg-sky-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    {hi ? 'हवा सहित' : 'With Air Drag'}
                  </button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={startDrop}
                disabled={isDropping}
                className="flex-1 py-3.5 px-5 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{hi ? 'वस्तु गिराएँ' : 'Drop Object'}</span>
              </button>
              <button
                type="button"
                onClick={resetDrop}
                className="py-3.5 px-4 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{hi ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>

            {finished && (
              <div className="text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{hi ? 'प्रयोग पासपोर्ट में दर्ज हुआ!' : 'Trial logged to your Learning Passport!'}</span>
              </div>
            )}
          </div>

          {/* Nova Tip */}
          <div className="bg-gradient-to-br from-sky-50 to-violet-50 rounded-3xl border border-sky-200 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-white">
                <SafeImage src={ASSETS.novaMascot} alt="Nova" className="w-full h-full object-cover" />
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {hi
                  ? 'अनोखा तथ्य: बिना हवा के, 50 kg की गेंद और एक हल्का पंख एक ही समय में गिरते हैं! केवल द्रव्यमान बदलने से गिरने का समय नहीं बदलता।'
                  : 'Fun clue: In a vacuum, a 50 kg bowling ball and a tiny feather hit the floor together! Mass increases energy (PE = mgh), not fall time.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskNova(
                  hi
                    ? 'वैक्यूम में भारी और हल्की वस्तु एक साथ क्यों गिरती है?'
                    : 'Why do a heavy ball and a feather fall at the same speed in a vacuum?'
                )
              }
              className="w-full py-2 px-3 rounded-xl bg-white border border-sky-200 hover:bg-sky-50 text-sky-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{hi ? 'Nova से समझें' : 'Ask Nova Why'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Trials Table */}
      {trials.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 overflow-x-auto">
          <h3 className="font-display font-bold text-lg text-slate-900 mb-4">
            {hi ? 'हाल के प्रयोग (Compare Trials)' : 'Session Comparison Table'}
          </h3>
          <table className="w-full text-sm text-left min-w-[520px]">
            <thead>
              <tr className="text-xs font-semibold text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-4">{hi ? 'दुनिया' : 'World'}</th>
                <th className="py-2 pr-4">{hi ? 'द्रव्यमान' : 'Mass'}</th>
                <th className="py-2 pr-4">{hi ? 'ऊँचाई' : 'Height'}</th>
                <th className="py-2 pr-4">{hi ? 'समय' : 'Fall Time'}</th>
                <th className="py-2">{hi ? 'अंतिम गति' : 'Impact Speed'}</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums divide-y divide-slate-100">
              {trials.map((t) => (
                <tr key={t.id}>
                  <td className="py-2.5 pr-4 font-sans font-semibold text-slate-800">{t.world}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{t.mass} kg</td>
                  <td className="py-2.5 pr-4 text-slate-600">{t.height} m</td>
                  <td className="py-2.5 pr-4 text-sky-700 font-semibold">{t.time.toFixed(2)} s</td>
                  <td className="py-2.5 text-violet-700 font-semibold">{t.speed.toFixed(1)} m/s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
