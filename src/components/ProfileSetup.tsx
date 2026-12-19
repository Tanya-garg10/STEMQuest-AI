import React, { useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { AVATAR_OPTIONS, SUBJECT_INFO } from '../data/content';
import { AgeGroup, AvatarId, ExplorerProfile, Language, SubjectId } from '../types';
import { CartoonAvatar } from './AvatarArt';

interface ProfileSetupProps {
  existingProfile: ExplorerProfile | null;
  language: Language;
  onSave: (profile: ExplorerProfile) => void;
  onCancel?: () => void;
}

export const ProfileSetup: React.FC<ProfileSetupProps> = ({
  existingProfile,
  language,
  onSave,
  onCancel,
}) => {
  const [nickname, setNickname] = useState(existingProfile?.nickname || '');
  const [avatar, setAvatar] = useState<AvatarId>(existingProfile?.avatar || 'astronaut');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(existingProfile?.ageGroup || '11-12');
  const [interests, setInterests] = useState<SubjectId[]>(
    existingProfile?.interests?.length ? existingProfile.interests : ['circuits', 'rockets']
  );
  const [lang, setLang] = useState<Language>(existingProfile?.language || language);
  const [error, setError] = useState('');

  const hi = lang === 'hi';

  const toggleInterest = (subject: SubjectId) => {
    setInterests((prev) =>
      prev.includes(subject)
        ? prev.length > 1
          ? prev.filter((item) => item !== subject)
          : prev
        : [...prev, subject]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nickname.trim();
    if (cleaned.length < 2) {
      setError(
        hi
          ? 'कृपया कम से कम 2 अक्षरों का एक प्यारा उपनाम लिखें।'
          : 'Please enter a nickname with at least 2 letters.'
      );
      return;
    }
    if (cleaned.length > 20) {
      setError(
        hi
          ? 'उपनाम 20 अक्षरों से छोटा होना चाहिए।'
          : 'Nickname must be 20 characters or shorter.'
      );
      return;
    }
    setError('');
    onSave({
      nickname: cleaned,
      avatar,
      ageGroup,
      interests,
      language: lang,
      createdAt: existingProfile?.createdAt || new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-violet-700 via-indigo-700 to-sky-600 px-6 sm:px-10 py-8 text-white">
          <p className="text-sm font-medium text-amber-200 mb-1">
            {hi ? 'खोजी प्रोफ़ाइल' : 'Explorer Profile'}
          </p>
          <h1 className="font-display font-bold text-3xl">
            {existingProfile
              ? hi
                ? 'अपनी प्रोफ़ाइल अपडेट करें'
                : 'Customize Your Explorer Badge'
              : hi
              ? 'STEMQuest AI में स्वागत है!'
              : 'Create Your Science Explorer Card'}
          </h1>
          <p className="mt-2 text-indigo-100 text-sm">
            {hi
              ? 'अपना कार्टून अवतार, उपनाम और पसंदीदा भाषा चुनें।'
              : 'Pick a cartoon avatar, a fun nickname, and your preferred language.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
          {/* Language Switch */}
          <div className="space-y-3">
            <label className="block font-display font-bold text-base text-slate-900">
              {hi ? 'भाषा चुनें (Language)' : 'Choose Language'}
            </label>
            <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 gap-1">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-white text-violet-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'hi'
                    ? 'bg-white text-violet-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                हिंदी (Hindi)
              </button>
            </div>
          </div>

          {/* Avatar Grid */}
          <div className="space-y-3">
            <label className="block font-display font-bold text-base text-slate-900">
              {hi ? 'अपना कार्टून अवतार चुनें' : 'Pick a Cartoon Avatar'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {AVATAR_OPTIONS.map((opt) => {
                const selected = avatar === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAvatar(opt.id)}
                    aria-pressed={selected}
                    className={`relative flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      selected
                        ? 'border-violet-600 bg-violet-50/70 shadow-sm'
                        : 'border-slate-200 hover:border-violet-300 bg-white'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-violet-700 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <CartoonAvatar avatar={opt.id} size={64} />
                    <span className="text-sm font-semibold text-slate-800">
                      {opt.label[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nickname */}
          <div className="space-y-2">
            <label htmlFor="explorer-nickname" className="block font-display font-bold text-base text-slate-900">
              {hi ? 'आपका उपनाम (असली पूरा नाम न लिखें)' : 'Explorer Nickname'}
            </label>
            <input
              id="explorer-nickname"
              type="text"
              maxLength={20}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                if (error) setError('');
              }}
              placeholder={hi ? 'जैसे: आरव, स्टारकिड, तारा...' : 'e.g., StarKid, Aarav, Orbit'}
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-300 focus:border-violet-600 text-base text-slate-900 bg-white"
            />
            {error && <p className="text-sm font-medium text-rose-600">{error}</p>}
          </div>

          {/* Age Group */}
          <div className="space-y-3">
            <label className="block font-display font-bold text-base text-slate-900">
              {hi ? 'आयु वर्ग चुनें' : 'Select Age Group'}
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['8-10', '11-12', '13-14'] as AgeGroup[]).map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setAgeGroup(group)}
                  aria-pressed={ageGroup === group}
                  className={`py-3 px-3 rounded-2xl border-2 text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                    ageGroup === group
                      ? 'border-sky-600 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                  }`}
                >
                  {group} {hi ? 'वर्ष' : 'yrs'}
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-3">
            <label className="block font-display font-bold text-base text-slate-900">
              {hi ? 'आपको क्या पसंद है?' : 'Favorite STEM Worlds'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['circuits', 'gravity', 'rockets'] as SubjectId[]).map((sub) => {
                const active = interests.includes(sub);
                const info = SUBJECT_INFO[sub];
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleInterest(sub)}
                    aria-pressed={active}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-2xl border-2 text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-violet-600 bg-violet-50 text-violet-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                    }`}
                  >
                    <span>{info.short[lang]}</span>
                    {active && <Check className="w-4 h-4 text-violet-700" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Privacy Guarantee */}
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              {hi
                ? 'आपकी सुरक्षा सबसे पहले: हम ईमेल, फोन नंबर, पता या पासवर्ड नहीं माँगते। आपकी प्रोफ़ाइल केवल इसी ब्राउज़र के LocalStorage में सुरक्षित रहती है।'
                : 'Kid-safe privacy: We never ask for email, phone number, address, or passwords. Your profile is saved strictly on this device.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 min-w-[200px] py-3.5 px-6 rounded-2xl bg-violet-700 hover:bg-violet-800 text-white font-bold text-base transition-colors cursor-pointer"
            >
              {existingProfile
                ? hi
                  ? 'बदलाव सहेजें'
                  : 'Save Profile'
                : hi
                ? 'मेरी यात्रा शुरू करें'
                : 'Save & Enter Dashboard'}
            </button>
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="py-3.5 px-6 rounded-2xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
              >
                {hi ? 'रद्द करें' : 'Cancel'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
