import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, CheckCircle2, Flame, Rocket, RotateCcw, AlertTriangle } from 'lucide-react';
import { ASSETS } from '../data/content';
import { Language, StemProgress, ViewId } from '../types';
import { SafeImage } from './AvatarArt';
import { LabSwitcher } from './LabSwitcher';

interface RocketLaunchLabProps {
  language: Language;
  progress: StemProgress;
  onLogExperiment: (entry: {
    subject: 'rockets';
    title: string;
    summary: string;
    metrics: string;
    milestones?: Partial<StemProgress['rocketMilestones']>;
  }) => void;
  onNavigate: (view: ViewId) => void;
  onAskNova: (question: string) => void;
}

interface FlightPoint {
  t: number;
  altKm: number;
  vel: number;
}

export const RocketLaunchLab: React.FC<RocketLaunchLabProps> = ({
  language,
  progress,
  onLogExperiment,
  onNavigate,
  onAskNova,
}) => {
  const hi = language === 'hi';

  // Rocket parameters
  const [thrustKn, setThrustKn] = useState(32); // kN -> N = thrustKn * 1000
  const [fuelMass, setFuelMass] = useState(60); // kg (educational scaled)
  const [dryMass, setDryMass] = useState(25); // kg
  const [padGravity, setPadGravity] = useState<'earth' | 'moon'>('earth');

  // Flight simulation state
  const [phase, setPhase] = useState<'ready' | 'flying' | 'complete' | 'too_heavy'>('ready');
  const [simTime, setSimTime] = useState(0);
  const [altitudeM, setAltitudeM] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [acceleration, setAcceleration] = useState(0);
  const [fuelLeft, setFuelLeft] = useState(60);
  const [maxAltKm, setMaxAltKm] = useState(0);
  const [maxVel, setMaxVel] = useState(0);
  const [curve, setCurve] = useState<FlightPoint[]>([]);
  const rafRef = useRef<number | null>(null);

  const g = padGravity === 'earth' ? 9.81 : 1.62;
  const totalMass = dryMass + fuelMass;
  // Educational thrust scaling so 20–80 kN feels intuitive against 35–160 kg rocket model
  const thrustForceN = thrustKn * 50; // Scaled educational units in N
  const weightForceN = totalMass * g;
  const initialNetForce = thrustForceN - weightForceN;
  const initialAccel = initialNetForce / totalMass;
  const twr = thrustForceN / Math.max(1, weightForceN);

  useEffect(() => {
    if (phase === 'ready') {
      setFuelLeft(fuelMass);
    }
  }, [fuelMass, phase]);

  const stopFlight = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => () => stopFlight(), []);

  const resetPad = () => {
    stopFlight();
    setPhase('ready');
    setSimTime(0);
    setAltitudeM(0);
    setVelocity(0);
    setAcceleration(0);
    setFuelLeft(fuelMass);
    setMaxAltKm(0);
    setMaxVel(0);
    setCurve([]);
  };

  const launchRocket = () => {
    stopFlight();
    if (twr <= 1.02) {
      setPhase('too_heavy');
      setAcceleration(0);
      setAltitudeM(0);
      setVelocity(0);
      onLogExperiment({
        subject: 'rockets',
        title: hi ? 'थ्रस्ट कम पड़ा (Too Heavy)' : 'Launch Scrubbed (Low Thrust)',
        summary: hi
          ? 'वजन थ्रस्ट से अधिक था इसलिए रॉकेट ऊपर नहीं उठ सका।'
          : 'Rocket weight exceeded thrust, so net upward force was zero or negative.',
        metrics: `TWR = ${twr.toFixed(2)} · Thrust = ${thrustKn} kN · Mass = ${totalMass} kg`,
        milestones: { testedHeavyFailure: true },
      });
      return;
    }

    setPhase('flying');
    setSimTime(0);
    setAltitudeM(0);
    setVelocity(0);
    setMaxAltKm(0);
    setMaxVel(0);
    setCurve([{ t: 0, altKm: 0, vel: 0 }]);

    // Run discrete educational physics simulation cleanly in real-time steps
    let t = 0;
    let alt = 0;
    let vel = 0;
    let fuel = fuelMass;
    let peakAlt = 0;
    let peakVel = 0;
    const points: FlightPoint[] = [{ t: 0, altKm: 0, vel: 0 }];
    // Fuel burn rate proportional to thrust
    const burnRateKgPerSec = 0.8 + thrustKn * 0.045;
    const dt = 0.25; // educational step
    let lastDraw = performance.now();

    const tick = (now: number) => {
      if (now - lastDraw < 32) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      lastDraw = now;

      // Advance 2 sub-steps per animation frame for responsive flight
      for (let i = 0; i < 2; i++) {
        const mass = dryMass + Math.max(0, fuel);
        const fThrust = fuel > 0 ? thrustForceN : 0;
        const fWeight = mass * g;
        // Mild educational atmospheric drag that fades as rocket climbs
        const atmoFactor = padGravity === 'moon' ? 0 : Math.max(0, 1 - alt / 60000);
        const fDrag = atmoFactor * 0.0005 * vel * Math.abs(vel);
        const fNet = fThrust - fWeight - fDrag;
        const acc = fNet / mass;

        vel = vel + acc * dt;
        alt = Math.max(0, alt + vel * dt);
        t += dt;
        if (fuel > 0) {
          fuel = Math.max(0, fuel - burnRateKgPerSec * dt);
        }

        if (alt > peakAlt) peakAlt = alt;
        if (vel > peakVel) peakVel = vel;

        setSimTime(t);
        setAltitudeM(alt);
        setVelocity(vel);
        setAcceleration(acc);
        setFuelLeft(fuel);
        setMaxAltKm(peakAlt / 1000);
        setMaxVel(peakVel);

        if (Math.round(t / dt) % 2 === 0) {
          points.push({ t, altKm: alt / 1000, vel });
        }

        // Stop once rocket peaks after fuel burnout so results appear crisply
        if ((fuel <= 0 && vel <= 0) || t >= 120) {
          setCurve([...points]);
          setPhase('complete');
          const peakKm = peakAlt / 1000;
          onLogExperiment({
            subject: 'rockets',
            title:
              peakKm >= 100
                ? hi
                  ? `अंतरिक्ष पहुँचा (${peakKm.toFixed(1)} किमी)`
                  : `Reached Space (${peakKm.toFixed(1)} km)`
                : hi
                ? `रॉकेट उड़ान (${peakKm.toFixed(1)} किमी)`
                : `Rocket Flight (${peakKm.toFixed(1)} km)`,
            summary:
              peakKm >= 100
                ? hi
                  ? 'बधाई! आपका रॉकेट 100 किमी कार्मैन रेखा पार करके अंतरिक्ष में पहुँचा।'
                  : 'Success! Your rocket crossed the 100 km Karman line into outer space!'
                : hi
                ? `रॉकेट ${peakKm.toFixed(1)} किमी की ऊँचाई तक पहुँचा।`
                : `Rocket reached a peak altitude of ${peakKm.toFixed(1)} km.`,
            metrics: `Peak = ${peakKm.toFixed(1)} km · Max V = ${Math.round(peakVel)} m/s · TWR = ${twr.toFixed(2)}`,
            milestones: {
              liftedOff: true,
              reachedStratosphere: peakKm >= 10 ? true : undefined,
              reachedSpace: peakKm >= 100 ? true : undefined,
            },
          });
          return;
        }
      }

      setCurve([...points]);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  // Visual rocket climb height (0% to 78%) mapped logarithmically so both 5 km and 120 km look awesome!
  const visualHeightPct = useMemo(() => {
    const km = altitudeM / 1000;
    return Math.min(78, (Math.log10(1 + km) / Math.log10(140)) * 78);
  }, [altitudeM]);

  // SVG altitude curve path
  const chartPath = useMemo(() => {
    if (curve.length < 2) return '';
    const maxT = Math.max(10, curve[curve.length - 1].t);
    const maxA = Math.max(20, maxAltKm * 1.15);
    return curve
      .map((pt, idx) => {
        const x = 32 + (pt.t / maxT) * 268;
        const y = 104 - (pt.altKm / maxA) * 84;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [curve, maxAltKm]);

  const flightZoneLabel =
    maxAltKm >= 100
      ? hi
        ? 'अंतरिक्ष (Space)'
        : 'Outer Space (>100 km)'
      : maxAltKm >= 10
      ? hi
        ? 'समताप मंडल (Stratosphere)'
        : 'Stratosphere (>10 km)'
      : hi
      ? 'निचला आकाश (Troposphere)'
      : 'Lower Atmosphere';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-violet-700">
            {hi ? 'न्यूटन गति नियम सिम्युलेटर' : 'Newton’s Laws Aerospace Simulation'}
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900">
            {hi ? 'रॉकेट लॉन्च सिम्युलेटर' : 'Rocket Launch Simulator'}
          </h1>
        </div>
        <LabSwitcher activeLab="rockets" language={language} onNavigate={onNavigate} />
      </div>

      {/* Goal strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-violet-50 border border-violet-200 text-sm text-violet-950">
        <div className="flex items-center gap-2">
          <Rocket className="w-4 h-4 text-violet-700 shrink-0" />
          <span>
            {hi
              ? 'लक्ष्य: 100 किमी कार्मैन रेखा पार करके अंतरिक्ष में पहुँचें!'
              : 'Goal: Balance thrust, fuel, and rocket mass to cross the 100 km Space Line!'}
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className={progress.rocketMilestones.liftedOff ? 'text-emerald-700' : 'text-slate-600'}>
            {progress.rocketMilestones.liftedOff ? '✓' : '○'} {hi ? 'सफल उड़ान' : 'Liftoff'}
          </span>
          <span className={progress.rocketMilestones.reachedSpace ? 'text-emerald-700' : 'text-slate-600'}>
            {progress.rocketMilestones.reachedSpace ? '✓' : '○'} {hi ? '100 किमी अंतरिक्ष' : '100 km Space'}
          </span>
        </div>
      </div>

      {/* Main Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Launch Pad Stage */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="relative rounded-3xl bg-gradient-to-b from-[#070b1f] via-[#1b164d] to-[#3b82f6] text-white border border-slate-700 p-6 min-h-[450px] flex flex-col justify-between overflow-hidden shadow-lg">
            {/* Altitude milestone lines */}
            <div className="absolute inset-x-0 top-14 border-t border-dashed border-amber-300/60 px-4 pt-1 flex justify-between text-[11px] font-mono text-amber-200">
              <span>100 km · Karman Line (Space)</span>
            </div>
            <div className="absolute inset-x-0 top-[44%] border-t border-dashed border-sky-200/35 px-4 pt-1 text-[11px] font-mono text-sky-100/80">
              10 km · Stratosphere
            </div>

            {/* Live HUD */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
              <span className="font-sans font-bold text-sm text-white">
                {phase === 'flying'
                  ? hi
                    ? 'उड़ान जारी!'
                    : 'IN FLIGHT'
                  : phase === 'complete'
                  ? hi
                    ? 'उड़ान पूरी!'
                    : `PEAK: ${maxAltKm.toFixed(1)} KM`
                  : phase === 'too_heavy'
                  ? hi
                    ? 'थ्रस्ट कम है!'
                    : 'THRUST TOO LOW'
                  : hi
                  ? 'लॉन्च पैड तैयार'
                  : 'READY ON PAD'}
              </span>
              <div className="flex items-center gap-3 text-sky-100">
                <span>ALT {(altitudeM / 1000).toFixed(1)} km</span>
                <span>·</span>
                <span>V {Math.round(velocity)} m/s</span>
                <span>·</span>
                <span>T+{simTime.toFixed(1)}s</span>
              </div>
            </div>

            {/* Animated Rocket */}
            <div className="relative flex-1 flex items-end justify-center">
              <div
                className="relative flex flex-col items-center transition-transform duration-75"
                style={{
                  transform: `translateY(-${visualHeightPct * 3.7}px)`,
                }}
              >
                {/* Rocket SVG */}
                <svg width="68" height="108" viewBox="0 0 68 108" aria-label="Rocket ship">
                  {/* Exhaust Flame */}
                  {phase === 'flying' && fuelLeft > 0 && (
                    <g>
                      <path
                        d="M24 84 L34 108 L44 84 Z"
                        fill="#FACC15"
                        opacity="0.95"
                      />
                      <path
                        d="M28 84 L34 100 L40 84 Z"
                        fill="#F97316"
                      />
                    </g>
                  )}
                  {/* Fins */}
                  <path d="M18 62 L6 84 L20 80 Z" fill="#FACC15" />
                  <path d="M50 62 L62 84 L48 80 Z" fill="#FACC15" />
                  {/* Body */}
                  <path d="M20 80 L20 34 Q34 2 48 34 L48 80 Z" fill="#FFFFFF" />
                  <path d="M22 30 Q34 4 46 30 Z" fill="#7C3AED" />
                  <rect x="20" y="64" width="28" height="6" fill="#7C3AED" />
                  {/* Window */}
                  <circle cx="34" cy="48" r="7" fill="#38BDF8" stroke="#4C1D95" strokeWidth="2.5" />
                  {/* Engine nozzle */}
                  <path d="M25 80 L43 80 L40 86 L28 86 Z" fill="#475569" />
                </svg>
              </div>
            </div>

            {/* Fuel Bar + Pad Ground */}
            <div className="relative z-10 -mx-6 -mb-6 bg-slate-900/85 border-t border-white/15 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-[180px]">
                <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                  {hi ? 'ईंधन' : 'Fuel'}
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
                    style={{ width: `${Math.round((fuelLeft / Math.max(1, fuelMass)) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-mono tabular-nums text-amber-300">
                  {Math.round(fuelLeft)} kg
                </span>
              </div>
              <div className="text-xs font-mono tabular-nums text-sky-200">
                a = {phase === 'flying' ? acceleration.toFixed(1) : Math.max(0, initialAccel).toFixed(1)} m/s²
              </div>
            </div>
          </div>

          {/* Flight Results & Altitude Chart */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'उड़ान परिणाम' : 'Flight Summary'}
              </div>
              <div className="font-mono font-bold text-2xl tabular-nums text-violet-700">
                {maxAltKm.toFixed(1)} <span className="text-xs text-slate-400">km peak</span>
              </div>
              <div className="text-xs text-slate-600 font-medium">
                {phase === 'too_heavy' ? (
                  <span className="text-rose-600 inline-flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {hi ? 'वजन ज्यादा है! थ्रस्ट बढ़ाएँ।' : 'Too heavy — increase thrust!'}
                  </span>
                ) : (
                  flightZoneLabel
                )}
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500 pt-1">
                Max V: {Math.round(maxVel)} m/s · TWR: {twr.toFixed(2)}
              </div>
            </div>

            <div className="sm:col-span-7 bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs font-semibold text-slate-500 mb-1">
                {hi ? 'ऊँचाई बनाम समय ग्राफ' : 'Altitude vs. Time Curve'}
              </div>
              <svg viewBox="0 0 315 118" className="w-full h-28" aria-label="Altitude graph">
                <line x1="30" y1="12" x2="30" y2="104" stroke="#CBD5E1" strokeWidth="1.5" />
                <line x1="30" y1="104" x2="304" y2="104" stroke="#CBD5E1" strokeWidth="1.5" />
                {chartPath ? (
                  <path
                    d={chartPath}
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <text x="165" y="60" textAnchor="middle" fill="#94A3B8" fontSize="11">
                    {hi ? 'ग्राफ देखने के लिए लॉन्च करें' : 'Launch rocket to plot trajectory'}
                  </text>
                )}
              </svg>
            </div>
          </div>
        </div>

        {/* Control Deck */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 flex-1">
            <h2 className="font-display font-bold text-xl text-slate-900">
              {hi ? 'रॉकेट डिज़ाइन कंट्रोल' : 'Rocket Controls'}
            </h2>

            {/* Pad Gravity */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                {hi ? 'लॉन्च पैड चुनें' : 'Launch Pad Gravity'}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'earth', label: hi ? 'पृथ्वी (9.81)' : 'Earth (9.81 m/s²)' },
                  { id: 'moon', label: hi ? 'चंद्रमा (1.62)' : 'Moon (1.62 m/s²)' },
                ] as const).map((pad) => (
                  <button
                    key={pad.id}
                    type="button"
                    onClick={() => {
                      setPadGravity(pad.id);
                      resetPad();
                    }}
                    className={`py-2.5 px-3 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                      padGravity === pad.id
                        ? 'border-violet-600 bg-violet-50 text-violet-900'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {pad.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="thrust-slider">{hi ? 'थ्रस्ट बल (Thrust)' : 'Engine Thrust'}</label>
                  <span className="font-mono tabular-nums text-violet-700">{thrustKn} kN</span>
                </div>
                <input
                  id="thrust-slider"
                  type="range"
                  min={10}
                  max={100}
                  step={2}
                  value={thrustKn}
                  onChange={(e) => {
                    setThrustKn(Number(e.target.value));
                    if (phase !== 'ready') resetPad();
                  }}
                  className="stem-slider w-full"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="fuel-slider">{hi ? 'ईंधन की मात्रा (Fuel)' : 'Fuel Load'}</label>
                  <span className="font-mono tabular-nums text-amber-700">{fuelMass} kg</span>
                </div>
                <input
                  id="fuel-slider"
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={fuelMass}
                  onChange={(e) => {
                    setFuelMass(Number(e.target.value));
                    if (phase !== 'ready') resetPad();
                  }}
                  className="stem-slider w-full"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <label htmlFor="dry-mass-slider">{hi ? 'रॉकेट बॉडी द्रव्यमान' : 'Rocket Dry Mass'}</label>
                  <span className="font-mono tabular-nums text-sky-700">{dryMass} kg</span>
                </div>
                <input
                  id="dry-mass-slider"
                  type="range"
                  min={10}
                  max={80}
                  step={5}
                  value={dryMass}
                  onChange={(e) => {
                    setDryMass(Number(e.target.value));
                    if (phase !== 'ready') resetPad();
                  }}
                  className="stem-slider w-full"
                />
              </div>
            </div>

            {/* Live Newton's 2nd Law readout */}
            <div className="p-4 rounded-2xl bg-violet-50/70 border border-violet-200 space-y-1.5 text-xs">
              <div className="font-bold text-violet-900">
                {hi ? 'न्यूटन का दूसरा नियम: F = m × a' : 'Newton’s 2nd Law: F = m × a'}
              </div>
              <div className="font-mono tabular-nums text-slate-700 flex justify-between">
                <span>Thrust / Weight (TWR):</span>
                <span className={twr > 1.02 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                  {twr.toFixed(2)} {twr > 1.02 ? '(Liftoff Ready)' : '(Too Heavy)'}
                </span>
              </div>
              <div className="font-mono tabular-nums text-slate-700 flex justify-between">
                <span>Total Launch Mass (m):</span>
                <span>{totalMass} kg</span>
              </div>
              <div className="font-mono tabular-nums text-slate-700 flex justify-between">
                <span>Liftoff Acceleration (a):</span>
                <span>{Math.max(0, initialAccel).toFixed(1)} m/s²</span>
              </div>
            </div>

            {/* Launch Controls */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={launchRocket}
                disabled={phase === 'flying'}
                className="flex-1 py-3.5 px-5 rounded-2xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>{hi ? 'रॉकेट लॉन्च करें' : 'Launch Rocket'}</span>
              </button>
              <button
                type="button"
                onClick={resetPad}
                className="py-3.5 px-4 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{hi ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>

            {phase === 'complete' && (
              <div className="text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{hi ? 'उड़ान परिणाम पासपोर्ट में सहेजा गया!' : 'Flight saved to your Learning Passport!'}</span>
              </div>
            )}
          </div>

          {/* Nova Clue */}
          <div className="bg-gradient-to-br from-violet-50 to-amber-50 rounded-3xl border border-violet-200 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-white">
                <SafeImage src={ASSETS.novaMascot} alt="Nova" className="w-full h-full object-cover" />
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {hi
                  ? 'युक्ति: हल्का रॉकेट (कम Dry Mass) और अधिक ईंधन + सही थ्रस्ट रखने पर जैसे ही ईंधन जलता है, रॉकेट और तेज़ होता जाता है!'
                  : 'Pro tip: Keep Dry Mass low and boost Fuel + Thrust. As fuel burns away, mass (m) shrinks—so acceleration (a = F ÷ m) climbs sky-high!'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onAskNova(
                  hi
                    ? 'रॉकेट में बल (Force), द्रव्यमान (Mass) और त्वरण (Acceleration) का क्या संबंध है?'
                    : 'How do force, mass, and acceleration work together during a rocket launch?'
                )
              }
              className="w-full py-2 px-3 rounded-xl bg-white border border-violet-200 hover:bg-violet-50 text-violet-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{hi ? 'Nova से पूछें' : 'Ask Nova About F = m × a'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
