import { AvatarId, BadgeDef, BilingualText, Language, MissionDef, QuizQuestion, SubjectId } from '../types';

export const ASSETS = {
  heroSpace: '/src/assets/images/hero_space_lab_1797671269076.jpg',
  novaMascot: '/src/assets/images/nova_mascot_1797671269782.jpg',
  circuitIsland: '/src/assets/images/world_circuit_island_1797671271850.jpg',
  gravityIsland: '/src/assets/images/world_gravity_observatory_1797671269764.jpg',
  rocketIsland: '/src/assets/images/world_rocket_pad_1797671271150.jpg',
};

export const AVATAR_OPTIONS: Array<{
  id: AvatarId;
  label: BilingualText;
  bg: string;
}> = [
  { id: 'astronaut', label: { en: 'Space Cadet', hi: 'अंतरिक्ष यात्री' }, bg: 'from-violet-500 to-indigo-600' },
  { id: 'inventor', label: { en: 'Circuit Builder', hi: 'सर्किट निर्माता' }, bg: 'from-amber-400 to-orange-500' },
  { id: 'pilot', label: { en: 'Rocket Pilot', hi: 'रॉकेट पायलट' }, bg: 'from-sky-400 to-blue-600' },
  { id: 'stargazer', label: { en: 'Star Watcher', hi: 'तारा खोजी' }, bg: 'from-purple-500 to-fuchsia-600' },
  { id: 'botanist', label: { en: 'Eco Explorer', hi: 'प्रकृति वैज्ञानिक' }, bg: 'from-emerald-400 to-teal-600' },
  { id: 'coder', label: { en: 'Logic Ninja', hi: 'लॉजिक निंजा' }, bg: 'from-cyan-500 to-indigo-500' },
];

export const SUBJECT_INFO: Record<
  SubjectId,
  {
    name: BilingualText;
    short: BilingualText;
    tagline: BilingualText;
    image: string;
    accentText: string;
    accentBg: string;
    barColor: string;
  }
> = {
  circuits: {
    name: { en: 'Circuit Builder', hi: 'सर्किट बिल्डर' },
    short: { en: 'Electricity', hi: 'बिजली' },
    tagline: {
      en: 'Connect batteries, wires, switches, and bulbs to light up the sky island.',
      hi: 'बैटरी, तार, स्विच और बल्ब जोड़कर आकाश द्वीप को रोशन करें।',
    },
    image: ASSETS.circuitIsland,
    accentText: 'text-amber-700',
    accentBg: 'bg-amber-50',
    barColor: 'bg-amber-500',
  },
  gravity: {
    name: { en: 'Gravity Lab', hi: 'गुरुत्वाकर्षण लैब' },
    short: { en: 'Gravity', hi: 'गुरुत्वाकर्षण' },
    tagline: {
      en: 'Drop objects on Earth, Moon, and Mars to measure speed and fall time.',
      hi: 'पृथ्वी, चंद्रमा और मंगल पर वस्तुएँ गिराकर समय और गति मापें।',
    },
    image: ASSETS.gravityIsland,
    accentText: 'text-sky-700',
    accentBg: 'bg-sky-50',
    barColor: 'bg-sky-500',
  },
  rockets: {
    name: { en: 'Rocket Launch', hi: 'रॉकेट लॉन्च' },
    short: { en: 'Rockets', hi: 'रॉकेट' },
    tagline: {
      en: 'Tune thrust, fuel, and mass to discover Newton’s laws in flight.',
      hi: 'थ्रस्ट, ईंधन और द्रव्यमान बदलकर न्यूटन के गति नियम खोजें।',
    },
    image: ASSETS.rocketIsland,
    accentText: 'text-violet-700',
    accentBg: 'bg-violet-50',
    barColor: 'bg-violet-600',
  },
};

export const LEVEL_TITLES: Array<{ level: number; minXp: number; title: BilingualText }> = [
  { level: 1, minXp: 0, title: { en: 'Curious Spark', hi: 'जिज्ञासु खोजी' } },
  { level: 2, minXp: 150, title: { en: 'Lab Apprentice', hi: 'लैब प्रशिक्षु' } },
  { level: 3, minXp: 350, title: { en: 'Junior Engineer', hi: 'जूनियर इंजीनियर' } },
  { level: 4, minXp: 600, title: { en: 'Orbit Explorer', hi: 'ऑर्बिट अन्वेषक' } },
  { level: 5, minXp: 900, title: { en: 'Star Captain', hi: 'स्टार कैप्टन' } },
  { level: 6, minXp: 1300, title: { en: 'Nova Master', hi: 'नोवा मास्टर' } },
];

export const getLevelFromXp = (xp: number) => {
  let current = LEVEL_TITLES[0];
  let next = LEVEL_TITLES[1];
  for (let i = 0; i < LEVEL_TITLES.length; i++) {
    if (xp >= LEVEL_TITLES[i].minXp) {
      current = LEVEL_TITLES[i];
      next = LEVEL_TITLES[i + 1] ?? {
        level: current.level + 1,
        minXp: current.minXp + 500,
        title: { en: 'Galaxy Scientist', hi: 'गैलेक्सी वैज्ञानिक' },
      };
    }
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
  return { current, next, progressPct, xpToNext: Math.max(0, next.minXp - xp) };
};

export const MISSIONS: MissionDef[] = [
  {
    id: 'm-circuit-1',
    subject: 'circuits',
    order: 1,
    title: { en: 'Light Up the Beacon', hi: 'बीकन को रोशन करें' },
    subtitle: {
      en: 'Build your very first complete electrical loop.',
      hi: 'अपना पहला पूरा विद्युत परिपथ (सर्किट) बनाएँ।',
    },
    difficulty: 'beginner',
    xpReward: 120,
    starReward: 2,
    milestoneKey: 'circuit.litSingleBulb',
    experimentGoalText: {
      en: 'Connect all 3 copper wires, turn the switch ON, and light the bulb in Circuit Builder.',
      hi: 'सर्किट बिल्डर में तीनों तांबे के तार जोड़ें, स्विच चालू करें और बल्ब जलाएँ।',
    },
    steps: [
      { en: 'Open the Circuit Builder lab.', hi: 'सर्किट बिल्डर लैब खोलें।' },
      { en: 'Connect Wire A, Wire B, and Wire C to close the loop.', hi: 'लूप पूरा करने के लिए तार A, B और C जोड़ें।' },
      { en: 'Switch the circuit ON so electrons flow.', hi: 'स्विच ON करें ताकि इलेक्ट्रॉन बह सकें।' },
      { en: 'Answer the quick check below to claim your reward.', hi: 'इनाम पाने के लिए नीचे दिए गए प्रश्न का उत्तर दें।' },
    ],
    knowledgeCheck: {
      question: {
        en: 'Why does a bulb turn off immediately when a switch is opened?',
        hi: 'स्विच बंद (Open) करते ही बल्ब तुरंत क्यों बुझ जाता है?',
      },
      options: [
        { en: 'The battery runs out of energy forever', hi: 'बैटरी की ऊर्जा हमेशा के लिए खत्म हो जाती है' },
        { en: 'The closed loop is broken, stopping electric current', hi: 'पूरा लूप टूट जाता है और करंट रुक जाता है' },
        { en: 'The glass bulb blocks the light inside', hi: 'कांच का बल्ब रोशनी को अंदर रोक लेता है' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'Electricity needs an unbroken closed loop to flow from the battery, through the bulb, and back.',
        hi: 'बिजली को बैटरी से बल्ब तक और वापस आने के लिए एक बिना टूटा हुआ पूरा रास्ता (लूप) चाहिए।',
      },
    },
  },
  {
    id: 'm-gravity-1',
    subject: 'gravity',
    order: 2,
    title: { en: 'Moon Drop Challenge', hi: 'चंद्रमा ड्रॉप चुनौती' },
    subtitle: {
      en: 'Compare how fast an object falls on Earth and on the Moon.',
      hi: 'पृथ्वी और चंद्रमा पर वस्तु के गिरने के समय की तुलना करें।',
    },
    difficulty: 'beginner',
    xpReward: 120,
    starReward: 2,
    milestoneKey: 'gravity.droppedOnMoon',
    experimentGoalText: {
      en: 'Run a drop experiment using the Moon gravity preset (1.62 m/s²) in Gravity Lab.',
      hi: 'गुरुत्वाकर्षण लैब में चंद्रमा (1.62 m/s²) चुनकर वस्तु गिराने का प्रयोग करें।',
    },
    steps: [
      { en: 'Open the Gravity Lab.', hi: 'गुरुत्वाकर्षण लैब खोलें।' },
      { en: 'Select the Moon preset (1.62 m/s²).', hi: 'चंद्रमा प्रीसेट (1.62 m/s²) चुनें।' },
      { en: 'Press Drop Object and watch the live fall timer.', hi: 'Drop Object दबाएँ और समय देखें।' },
      { en: 'Pass the knowledge check to earn XP.', hi: 'XP पाने के लिए प्रश्न का सही उत्तर दें।' },
    ],
    knowledgeCheck: {
      question: {
        en: 'If you drop a ball from 20 meters on Earth vs the Moon, where does it land faster?',
        hi: '20 मीटर से गेंद गिराने पर पृथ्वी और चंद्रमा में से कहाँ पहले गिरेगी?',
      },
      options: [
        { en: 'On Earth, because Earth has stronger gravity', hi: 'पृथ्वी पर, क्योंकि पृथ्वी का गुरुत्वाकर्षण अधिक है' },
        { en: 'On the Moon, because it has less air', hi: 'चंद्रमा पर, क्योंकि वहाँ हवा कम है' },
        { en: 'Exactly the same time on both', hi: 'दोनों पर बिल्कुल एक ही समय में' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'Earth pulls objects about 6 times harder than the Moon, so objects accelerate faster downward.',
        hi: 'पृथ्वी चंद्रमा की तुलना में लगभग 6 गुना अधिक बल से खींचती है, इसलिए वस्तु जल्दी नीचे गिरती है।',
      },
    },
  },
  {
    id: 'm-rocket-1',
    subject: 'rockets',
    order: 3,
    title: { en: 'First Liftoff!', hi: 'पहली उड़ान!' },
    subtitle: {
      en: 'Balance thrust and weight to launch your rocket off the pad.',
      hi: 'थ्रस्ट और वजन का संतुलन बनाकर रॉकेट को उड़ान दें।',
    },
    difficulty: 'beginner',
    xpReward: 130,
    starReward: 2,
    milestoneKey: 'rocket.liftedOff',
    experimentGoalText: {
      en: 'Launch a rocket with enough thrust to beat gravity and lift off in Rocket Launch Lab.',
      hi: 'रॉकेट लॉन्च लैब में गुरुत्वाकर्षण से अधिक थ्रस्ट सेट करके सफल लॉन्च करें।',
    },
    steps: [
      { en: 'Open the Rocket Launch simulator.', hi: 'रॉकेट लॉन्च सिम्युलेटर खोलें।' },
      { en: 'Adjust Thrust higher than the rocket’s weight.', hi: 'थ्रस्ट को रॉकेट के वजन से अधिक सेट करें।' },
      { en: 'Click Launch Rocket and observe acceleration.', hi: 'Launch Rocket दबाएँ और त्वरण (acceleration) देखें।' },
      { en: 'Complete the quick check below.', hi: 'नीचे दिया गया छोटा प्रश्न हल करें।' },
    ],
    knowledgeCheck: {
      question: {
        en: 'For a rocket to lift upward off the ground, what must happen?',
        hi: 'रॉकेट को जमीन से ऊपर उठने के लिए क्या जरूरी है?',
      },
      options: [
        { en: 'Gravity must be stronger than thrust', hi: 'गुरुत्वाकर्षण थ्रस्ट से अधिक होना चाहिए' },
        { en: 'Thrust must be stronger than the rocket’s weight', hi: 'थ्रस्ट रॉकेट के वजन से अधिक होना चाहिए' },
        { en: 'The rocket must have zero fuel', hi: 'रॉकेट में ईंधन शून्य होना चाहिए' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'Upward thrust must exceed downward weight so there is positive upward net force (F = m × a).',
        hi: 'ऊपर की ओर लगने वाला थ्रस्ट नीचे के वजन से ज्यादा होना चाहिए ताकि ऊपर की ओर कुल बल मिले।',
      },
    },
  },
  {
    id: 'm-circuit-2',
    subject: 'circuits',
    order: 4,
    title: { en: 'Conductors & Twin Bulbs', hi: 'सुचालक और दोहरे बल्ब' },
    subtitle: {
      en: 'Test an insulator material and learn why copper wires matter.',
      hi: 'कुचालक (Insulator) का परीक्षण करें और जानें कि तांबा क्यों जरूरी है।',
    },
    difficulty: 'intermediate',
    xpReward: 160,
    starReward: 3,
    unlockRequirement: {
      missionId: 'm-circuit-1',
      label: { en: 'Complete Light Up the Beacon', hi: 'पहले "बीकन को रोशन करें" पूरा करें' },
    },
    milestoneKey: 'circuit.testedInsulator',
    experimentGoalText: {
      en: 'Switch the wire material to Rubber (Insulator) with the switch ON to see why current stops.',
      hi: 'स्विच ON रखकर तार की सामग्री को रबर (कुचालक) में बदलकर परीक्षण करें।',
    },
    steps: [
      { en: 'Open Circuit Builder.', hi: 'सर्किट बिल्डर खोलें।' },
      { en: 'Select Rubber (Insulator) as the wire material.', hi: 'तार की सामग्री में रबर (Insulator) चुनें।' },
      { en: 'Observe what happens to current and bulb glow.', hi: 'देखें कि करंट और बल्ब की रोशनी पर क्या असर होता है।' },
      { en: 'Pass the knowledge check to claim 160 XP.', hi: '160 XP पाने के लिए प्रश्न का उत्तर दें।' },
    ],
    knowledgeCheck: {
      question: {
        en: 'Why do electrical cables wrap rubber plastic around copper wire?',
        hi: 'बिजली के तारों में तांबे के ऊपर रबर या प्लास्टिक क्यों लगाया जाता है?',
      },
      options: [
        { en: 'Rubber blocks electricity so it is safe to touch', hi: 'रबर बिजली को रोकता है जिससे इसे छूना सुरक्षित रहता है' },
        { en: 'Rubber makes the bulb twice as bright', hi: 'रबर बल्ब को दोगुना चमकीला बनाता है' },
        { en: 'Copper cannot carry electricity without plastic', hi: 'तांबा प्लास्टिक के बिना बिजली नहीं ले जा सकता' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'Copper is a great conductor that carries electricity, while rubber is an insulator that keeps our hands safe.',
        hi: 'तांबा अच्छा सुचालक है और रबर कुचालक है जो हमें बिजली के झटके से बचाता है।',
      },
    },
  },
  {
    id: 'm-gravity-2',
    subject: 'gravity',
    order: 5,
    title: { en: 'Galileo’s Vacuum Test', hi: 'गैलीलियो का वैक्यूम प्रयोग' },
    subtitle: {
      en: 'Prove whether heavy objects fall faster than light objects without air.',
      hi: 'सिद्ध करें कि हवा के बिना भारी और हल्की वस्तुएँ एक साथ गिरती हैं या नहीं।',
    },
    difficulty: 'intermediate',
    xpReward: 160,
    starReward: 3,
    unlockRequirement: {
      missionId: 'm-gravity-1',
      label: { en: 'Complete Moon Drop Challenge', hi: 'पहले "चंद्रमा ड्रॉप चुनौती" पूरा करें' },
    },
    milestoneKey: 'gravity.comparedVacuum',
    experimentGoalText: {
      en: 'Turn on Side-by-Side Comparison in Vacuum mode and run a drop in Gravity Lab.',
      hi: 'गुरुत्वाकर्षण लैब में वैक्यूम तुलना मोड चालू करके प्रयोग चलाएँ।',
    },
    steps: [
      { en: 'Open Gravity Lab.', hi: 'गुरुत्वाकर्षण लैब खोलें।' },
      { en: 'Toggle Compare Mode ON and choose Vacuum.', hi: 'Compare Mode चालू करें और Vacuum चुनें।' },
      { en: 'Drop both objects and check their landing times.', hi: 'दोनों वस्तुएँ गिराएँ और गिरने का समय जाँचें।' },
      { en: 'Complete the knowledge check.', hi: 'प्रश्न का उत्तर देकर मिशन पूरा करें।' },
    ],
    knowledgeCheck: {
      question: {
        en: 'In a vacuum with zero air resistance, a feather and a heavy ball fall:',
        hi: 'बिना हवा (वैक्यूम) में एक पंख और एक भारी गेंद कैसे गिरते हैं?',
      },
      options: [
        { en: 'The heavy ball lands way earlier', hi: 'भारी गेंद बहुत पहले गिरती है' },
        { en: 'At the exact same rate and land together', hi: 'बिल्कुल एक ही गति से और एक साथ गिरते हैं' },
        { en: 'The feather floats upward', hi: 'पंख ऊपर उड़ जाता है' },
      ],
      correctIndex: 1,
      explanation: {
        en: 'Gravity accelerates all masses equally! Only air drag slows a feather down in Earth’s atmosphere.',
        hi: 'गुरुत्वाकर्षण सभी द्रव्यमानों को समान गति से बढ़ाता है। केवल हवा का प्रतिरोध पंख को धीमा करता है।',
      },
    },
  },
  {
    id: 'm-rocket-2',
    subject: 'rockets',
    order: 6,
    title: { en: 'Reach Outer Space', hi: 'अंतरिक्ष की सीमा पार करें' },
    subtitle: {
      en: 'Cross the 100 km Karman line by optimizing mass, fuel, and thrust.',
      hi: 'द्रव्यमान, ईंधन और थ्रस्ट को संतुलित करके 100 किमी कार्मैन रेखा पार करें।',
    },
    difficulty: 'advanced',
    xpReward: 200,
    starReward: 4,
    unlockRequirement: {
      missionId: 'm-rocket-1',
      label: { en: 'Complete First Liftoff!', hi: 'पहले "पहली उड़ान!" पूरा करें' },
    },
    milestoneKey: 'rocket.reachedSpace',
    experimentGoalText: {
      en: 'Design a rocket launch that reaches at least 100 km peak altitude in Rocket Launch Lab.',
      hi: 'रॉकेट लॉन्च लैब में कम से कम 100 किमी की ऊँचाई तक रॉकेट पहुँचाएँ।',
    },
    steps: [
      { en: 'Open Rocket Launch simulator.', hi: 'रॉकेट लॉन्च सिम्युलेटर खोलें।' },
      { en: 'Keep dry mass low, load plenty of fuel, and tune high thrust.', hi: 'कम सूखा द्रव्यमान, पर्याप्त ईंधन और उच्च थ्रस्ट चुनें।' },
      { en: 'Cross the 100 km Space Boundary!', hi: '100 किमी अंतरिक्ष सीमा पार करें!' },
      { en: 'Answer the final Newton’s Law check.', hi: 'न्यूटन के नियम वाले अंतिम प्रश्न का उत्तर दें।' },
    ],
    knowledgeCheck: {
      question: {
        en: 'As a rocket burns its fuel in flight, what happens to its acceleration if thrust stays constant?',
        hi: 'उड़ान के दौरान ईंधन जलने पर अगर थ्रस्ट वही रहे, तो त्वरण (acceleration) का क्या होता है?',
      },
      options: [
        { en: 'Acceleration increases because the rocket gets lighter', hi: 'त्वरण बढ़ता है क्योंकि रॉकेट हल्का हो जाता है' },
        { en: 'Acceleration drops to zero immediately', hi: 'त्वरण तुरंत शून्य हो जाता है' },
        { en: 'Acceleration stays completely unchanged', hi: 'त्वरण बिल्कुल नहीं बदलता' },
      ],
      correctIndex: 0,
      explanation: {
        en: 'From a = F ÷ m, when mass (m) gets smaller as fuel burns, the same force (F) produces bigger acceleration!',
        hi: 'सूत्र a = F ÷ m के अनुसार, जैसे-जैसे ईंधन जलता है और द्रव्यमान कम होता है, त्वरण बढ़ता जाता है!',
      },
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // CIRCUITS
  {
    id: 'q-c1',
    subject: 'circuits',
    difficulty: 'beginner',
    question: {
      en: 'Which part supplies electrical energy to push electrons around a circuit?',
      hi: 'सर्किट में इलेक्ट्रॉन को आगे धकेलने के लिए ऊर्जा कौन देता है?',
    },
    options: [
      { en: 'Battery', hi: 'बैटरी' },
      { en: 'Switch', hi: 'स्विच' },
      { en: 'Plastic casing', hi: 'प्लास्टिक कवर' },
      { en: 'Glass cover', hi: 'कांच का ढक्कन' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Think of the component marked with + and − ends.',
      hi: 'उस हिस्से को याद करो जिस पर + और − चिह्न बने होते हैं।',
    },
    explanation: {
      en: 'A battery provides voltage (electrical push) that drives current around the closed loop.',
      hi: 'बैटरी वोल्टेज (विद्युत धक्का) देती है जिससे पूरे लूप में करंट बहता है।',
    },
  },
  {
    id: 'q-c2',
    subject: 'circuits',
    difficulty: 'beginner',
    question: {
      en: 'Which material is the best conductor of electricity?',
      hi: 'बिजली का सबसे अच्छा सुचालक (conductor) कौन-सा पदार्थ है?',
    },
    options: [
      { en: 'Rubber', hi: 'रबर' },
      { en: 'Copper', hi: 'तांबा' },
      { en: 'Dry wood', hi: 'सूखी लकड़ी' },
      { en: 'Cotton', hi: 'कपास' },
    ],
    correctIndex: 1,
    hint: {
      en: 'Look inside most phone chargers and home power wires.',
      hi: 'अधिकतर चार्जर और बिजली के तारों के अंदर कौन-सी धातु होती है?',
    },
    explanation: {
      en: 'Copper allows electrons to move freely, making it ideal for electrical wiring.',
      hi: 'तांबा इलेक्ट्रॉनों को आसानी से बहने देता है, इसलिए यह तारों के लिए उत्तम है।',
    },
  },
  {
    id: 'q-c3',
    subject: 'circuits',
    difficulty: 'intermediate',
    question: {
      en: 'If you add a second identical bulb in series using the same battery, each bulb becomes:',
      hi: 'एक ही बैटरी में श्रेणी क्रम (series) में दूसरा बल्ब जोड़ने पर हर बल्ब कैसा दिखेगा?',
    },
    options: [
      { en: 'Brighter', hi: 'ज्यादा चमकीला' },
      { en: 'Dimmer', hi: 'थोड़ा धीमा (कम चमकीला)' },
      { en: 'Cold and frozen', hi: 'बर्फ जैसा ठंडा' },
      { en: 'Twice as big', hi: 'दोगुना बड़ा' },
    ],
    correctIndex: 1,
    hint: {
      en: 'Both bulbs must share the same electrical push from the battery.',
      hi: 'दोनों बल्बों को बैटरी की वही ऊर्जा आपस में बांटनी पड़ती है।',
    },
    explanation: {
      en: 'Adding a bulb in series increases total resistance, which lowers the current so each bulb glows dimmer.',
      hi: 'श्रेणी क्रम में दूसरा बल्ब जोड़ने से प्रतिरोध बढ़ता है, इसलिए करंट कम होकर रोशनी थोड़ी धीमी हो जाती है।',
    },
  },
  {
    id: 'q-c4',
    subject: 'circuits',
    difficulty: 'intermediate',
    question: {
      en: 'In Ohm’s Law (I = V ÷ R), what happens to current (I) if you double the voltage (V)?',
      hi: 'ओम के नियम (I = V ÷ R) में यदि वोल्टेज (V) दोगुना हो जाए, तो करंट (I) क्या होगा?',
    },
    options: [
      { en: 'It doubles', hi: 'यह दोगुना हो जाता है' },
      { en: 'It becomes zero', hi: 'यह शून्य हो जाता है' },
      { en: 'It drops in half', hi: 'यह आधा हो जाता है' },
      { en: 'It changes color', hi: 'इसका रंग बदल जाता है' },
    ],
    correctIndex: 0,
    hint: {
      en: 'More push with the same resistance moves electrons faster.',
      hi: 'समान प्रतिरोध पर ज्यादा वोल्टेज लगाने से इलेक्ट्रॉन तेजी से चलते हैं।',
    },
    explanation: {
      en: 'With constant resistance R, doubling the voltage V gives twice the current I.',
      hi: 'यदि प्रतिरोध स्थिर रहे, तो वोल्टेज दोगुना करने से करंट भी दोगुना हो जाता है।',
    },
  },
  {
    id: 'q-c5',
    subject: 'circuits',
    difficulty: 'advanced',
    question: {
      en: 'A 3V battery connects to a circuit with 15 Ω total resistance. What is the electric current?',
      hi: '3V बैटरी 15 Ω प्रतिरोध वाले सर्किट से जुड़ी है। करंट कितना होगा?',
    },
    options: [
      { en: '0.2 A', hi: '0.2 A' },
      { en: '5.0 A', hi: '5.0 A' },
      { en: '45 A', hi: '45 A' },
      { en: '12 A', hi: '12 A' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Divide Voltage (3) by Resistance (15).',
      hi: 'वोल्टेज (3) को प्रतिरोध (15) से भाग दें।',
    },
    explanation: {
      en: 'Using I = V ÷ R: 3V ÷ 15 Ω = 0.2 Amps.',
      hi: 'I = V ÷ R सूत्र से: 3V ÷ 15 Ω = 0.2 एम्पियर।',
    },
  },
  {
    id: 'q-c6',
    subject: 'circuits',
    difficulty: 'advanced',
    question: {
      en: 'What is an “open circuit”?',
      hi: '“ओपन सर्किट” (खुला परिपथ) किसे कहते हैं?',
    },
    options: [
      { en: 'A loop with a gap so electricity cannot complete its path', hi: 'एक ऐसा रास्ता जिसमें गैप हो और बिजली पूरी तरह न घूम पाए' },
      { en: 'A circuit placed outdoors in the park', hi: 'पार्क में रखा गया सर्किट' },
      { en: 'A battery with extra voltage', hi: 'ज्यादा वोल्टेज वाली बैटरी' },
      { en: 'Two bulbs glowing super brightly', hi: 'तेजी से चमकते दो बल्ब' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Think of an open drawbridge where cars cannot cross.',
      hi: 'एक खुले हुए पुल की कल्पना करो जहाँ से गाड़ियाँ पार नहीं हो सकतीं।',
    },
    explanation: {
      en: 'When a switch is flipped off or a wire is disconnected, it creates a gap—an open circuit with zero current.',
      hi: 'स्विच बंद होने या तार हटने से रास्ते में गैप बन जाता है, जिसे ओपन सर्किट कहते हैं।',
    },
  },

  // GRAVITY
  {
    id: 'q-g1',
    subject: 'gravity',
    difficulty: 'beginner',
    question: {
      en: 'Which force pulls objects down toward the center of Earth?',
      hi: 'कौन-सा बल वस्तुओं को पृथ्वी के केंद्र की ओर खींचता है?',
    },
    options: [
      { en: 'Gravity', hi: 'गुरुत्वाकर्षण' },
      { en: 'Sound', hi: 'ध्वनि' },
      { en: 'Sunlight', hi: 'सूर्य का प्रकाश' },
      { en: 'Color', hi: 'रंग' },
    ],
    correctIndex: 0,
    hint: {
      en: 'It keeps your feet on the ground and planets in orbit.',
      hi: 'यही बल आपके पैरों को जमीन पर और ग्रहों को कक्षा में रखता है।',
    },
    explanation: {
      en: 'Gravity is the invisible pulling force between objects that have mass.',
      hi: 'गुरुत्वाकर्षण वह अदृश्य आकर्षण बल है जो द्रव्यमान वाली वस्तुओं के बीच लगता है।',
    },
  },
  {
    id: 'q-g2',
    subject: 'gravity',
    difficulty: 'beginner',
    question: {
      en: 'Which place has the weakest gravity among Earth, Moon, and Mars?',
      hi: 'पृथ्वी, चंद्रमा और मंगल में से किसका गुरुत्वाकर्षण सबसे कम है?',
    },
    options: [
      { en: 'Earth', hi: 'पृथ्वी' },
      { en: 'Mars', hi: 'मंगल' },
      { en: 'Moon', hi: 'चंद्रमा' },
      { en: 'All are identical', hi: 'तीनों बराबर हैं' },
    ],
    correctIndex: 2,
    hint: {
      en: 'It is the smallest world of the three, where astronauts bounce high!',
      hi: 'यह तीनों में सबसे छोटा है, जहाँ अंतरिक्ष यात्री ऊँची छलांग लगाते हैं!',
    },
    explanation: {
      en: 'The Moon has gravity of only 1.62 m/s²—about one-sixth of Earth’s gravity.',
      hi: 'चंद्रमा का गुरुत्वाकर्षण केवल 1.62 m/s² है—पृथ्वी का लगभग छठा हिस्सा।',
    },
  },
  {
    id: 'q-g3',
    subject: 'gravity',
    difficulty: 'intermediate',
    question: {
      en: 'How does Mars gravity (3.72 m/s²) compare to Earth gravity (9.81 m/s²)?',
      hi: 'मंगल का गुरुत्वाकर्षण (3.72 m/s²) पृथ्वी (9.81 m/s²) की तुलना में कैसा है?',
    },
    options: [
      { en: 'About 38% as strong as Earth’s', hi: 'पृथ्वी की तुलना में लगभग 38% मजबूत' },
      { en: 'Five times stronger than Earth’s', hi: 'पृथ्वी से पाँच गुना अधिक' },
      { en: 'Zero gravity', hi: 'शून्य गुरुत्वाकर्षण' },
      { en: 'Stronger only at night', hi: 'केवल रात में मजबूत' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Compare 3.72 with almost 10.',
      hi: '3.72 की तुलना लगभग 10 से करके देखें।',
    },
    explanation: {
      en: '3.72 ÷ 9.81 ≈ 0.38, so things weigh roughly 38% as much on Mars as on Earth.',
      hi: '3.72 ÷ 9.81 ≈ 0.38 होता है, इसलिए मंगल पर वस्तुओं का वजन पृथ्वी का लगभग 38% होता है।',
    },
  },
  {
    id: 'q-g4',
    subject: 'gravity',
    difficulty: 'intermediate',
    question: {
      en: 'If you drop a rock from 4 times higher up (with no air), what happens to its fall time?',
      hi: 'अगर आप पत्थर को 4 गुना ऊँचाई से गिराएँ (बिना हवा के), तो गिरने के समय पर क्या असर होगा?',
    },
    options: [
      { en: 'It doubles (2× longer)', hi: 'यह दोगुना (2×) हो जाता है' },
      { en: 'It becomes 4× longer', hi: 'यह 4× हो जाता है' },
      { en: 'It gets shorter', hi: 'यह कम हो जाता है' },
      { en: 'It stays the same', hi: 'वही रहता है' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Remember the square root in t = √(2h / g).',
      hi: 'सूत्र t = √(2h / g) में वर्गमूल (square root) याद रखें।',
    },
    explanation: {
      en: 'Because t depends on √h, multiplying height by 4 multiplies fall time by √4 = 2.',
      hi: 'समय ऊँचाई के वर्गमूल पर निर्भर करता है, इसलिए 4 गुना ऊँचाई पर समय √4 = 2 गुना होता है।',
    },
  },
  {
    id: 'q-g5',
    subject: 'gravity',
    difficulty: 'advanced',
    question: {
      en: 'Using g ≈ 10 m/s², how fast is a falling ball moving after 3 seconds (no air)?',
      hi: 'g ≈ 10 m/s² मानें, तो 3 सेकंड बाद गिरती गेंद की गति कितनी होगी?',
    },
    options: [
      { en: '30 m/s', hi: '30 m/s' },
      { en: '13 m/s', hi: '13 m/s' },
      { en: '3 m/s', hi: '3 m/s' },
      { en: '100 m/s', hi: '100 m/s' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Each second, gravity adds g m/s to speed: v = g × t.',
      hi: 'हर सेकंड गति में g जुड़ता है: v = g × t।',
    },
    explanation: {
      en: 'With v = g × t, after 3 seconds at 10 m/s² the speed is 10 × 3 = 30 m/s.',
      hi: 'v = g × t सूत्र से: 10 × 3 = 30 m/s।',
    },
  },
  {
    id: 'q-g6',
    subject: 'gravity',
    difficulty: 'advanced',
    question: {
      en: 'Why does a heavier object hit with more impact energy even if it lands at the same speed?',
      hi: 'एक ही गति से गिरने पर भी भारी वस्तु ज्यादा ऊर्जा से क्यों टकराती है?',
    },
    options: [
      { en: 'Kinetic energy depends on mass (KE = ½mv²)', hi: 'गतिज ऊर्जा द्रव्यमान पर निर्भर करती है (KE = ½mv²)' },
      { en: 'Heavy objects glow brighter', hi: 'भारी वस्तुएँ ज्यादा चमकती हैं' },
      { en: 'Light objects have negative gravity', hi: 'हल्की वस्तुओं में नकारात्मक गुरुत्वाकर्षण होता है' },
      { en: 'Air pushes heavy objects downward', hi: 'हवा भारी वस्तुओं को नीचे धकेलती है' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Look at the m inside ½mv².',
      hi: 'सूत्र ½mv² में m (द्रव्यमान) को ध्यान से देखो।',
    },
    explanation: {
      en: 'Both speed and mass matter for energy. More mass at the same speed means more kinetic energy.',
      hi: 'गतिज ऊर्जा में गति और द्रव्यमान दोनों का महत्व है। अधिक द्रव्यमान का अर्थ अधिक ऊर्जा है।',
    },
  },

  // ROCKETS
  {
    id: 'q-r1',
    subject: 'rockets',
    difficulty: 'beginner',
    question: {
      en: 'Which push lifts a rocket upward into the sky?',
      hi: 'कौन-सा बल रॉकेट को ऊपर आकाश में धकेलता है?',
    },
    options: [
      { en: 'Thrust', hi: 'थ्रस्ट (धक्का)' },
      { en: 'Friction', hi: 'घर्षण' },
      { en: 'Shadow', hi: 'छाया' },
      { en: 'Magnetism', hi: 'चुंबकत्व' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Hot exhaust blasts downward to create this upward force.',
      hi: 'गर्म गैसें नीचे निकलती हैं तो ऊपर की ओर यही बल बनता है।',
    },
    explanation: {
      en: 'Thrust is the upward reaction force created when rocket engines push exhaust gases downward.',
      hi: 'रॉकेट इंजन जब गैस को नीचे धकेलते हैं, तो प्रतिक्रिया में ऊपर की ओर थ्रस्ट उत्पन्न होता है।',
    },
  },
  {
    id: 'q-r2',
    subject: 'rockets',
    difficulty: 'beginner',
    question: {
      en: 'Why do rockets carry so much fuel compared to their cabin?',
      hi: 'रॉकेट अपने केबिन की तुलना में इतना अधिक ईंधन क्यों ले जाते हैं?',
    },
    options: [
      { en: 'Escaping Earth’s gravity requires huge sustained thrust', hi: 'पृथ्वी के गुरुत्वाकर्षण से बाहर निकलने के लिए बहुत अधिक थ्रस्ट चाहिए' },
      { en: 'Fuel makes the rocket paint shiny', hi: 'ईंधन रॉकेट के रंग को चमकीला बनाता है' },
      { en: 'To keep astronauts warm only', hi: 'केवल यात्रियों को गर्म रखने के लिए' },
      { en: 'Space is full of petrol pumps', hi: 'अंतरिक्ष में पेट्रोल पंप होते हैं' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Think about how heavy gravity feels and how far space is (100 km up!).',
      hi: 'सोचिए पृथ्वी का गुरुत्वाकर्षण कितना भारी है और अंतरिक्ष 100 किमी ऊपर है!',
    },
    explanation: {
      en: 'Real rockets are mostly fuel because lifting against Earth’s gravity demands continuous high thrust.',
      hi: 'पृथ्वी के खिंचाव के विरुद्ध लगातार उड़ने के लिए बहुत अधिक ईंधन जलाना पड़ता है।',
    },
  },
  {
    id: 'q-r3',
    subject: 'rockets',
    difficulty: 'intermediate',
    question: {
      en: 'Which law explains why exhaust pushing down pushes a rocket up?',
      hi: 'गैस नीचे धकेलने पर रॉकेट ऊपर क्यों जाता है—यह कौन-सा नियम है?',
    },
    options: [
      { en: 'Newton’s Third Law (Action & Reaction)', hi: 'न्यूटन का तीसरा नियम (क्रिया और प्रतिक्रिया)' },
      { en: 'Ohm’s Law', hi: 'ओम का नियम' },
      { en: 'Law of Reflection', hi: 'परावर्तन का नियम' },
      { en: 'Water Cycle', hi: 'जल चक्र' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Every action has an equal and opposite... what?',
      hi: 'हर क्रिया की बराबर और विपरीत... क्या होती है?',
    },
    explanation: {
      en: 'Newton’s Third Law: pushing gas downward creates an equal and opposite force pushing the rocket upward.',
      hi: 'न्यूटन के तीसरे नियम के अनुसार गैस नीचे फेंकने से रॉकेट पर ऊपर की ओर बराबर बल लगता है।',
    },
  },
  {
    id: 'q-r4',
    subject: 'rockets',
    difficulty: 'intermediate',
    question: {
      en: 'How high is the Karman line, where outer space is generally said to begin?',
      hi: 'कार्मैन रेखा (अंतरिक्ष की सीमा) कितनी ऊँचाई पर मानी जाती है?',
    },
    options: [
      { en: '100 km', hi: '100 किमी' },
      { en: '5 km', hi: '5 किमी' },
      { en: '1,000,000 km', hi: '10,00,000 किमी' },
      { en: '100 meters', hi: '100 मीटर' },
    ],
    correctIndex: 0,
    hint: {
      en: 'You can try crossing this line in our Rocket Launch Lab!',
      hi: 'आप हमारी रॉकेट लॉन्च लैब में इसी रेखा को पार करने की कोशिश कर सकते हैं!',
    },
    explanation: {
      en: 'At about 100 kilometers altitude, the atmosphere becomes extremely thin—marking the Karman line.',
      hi: 'लगभग 100 किमी की ऊँचाई पर वायुमंडल बहुत पतला हो जाता है, इसे कार्मैन रेखा कहते हैं।',
    },
  },
  {
    id: 'q-r5',
    subject: 'rockets',
    difficulty: 'advanced',
    question: {
      en: 'A 100 kg rocket experiences 1,500 N of net upward force. What is its acceleration?',
      hi: '100 किग्रा के रॉकेट पर ऊपर की ओर 1,500 N का कुल बल लगता है। उसका त्वरण क्या होगा?',
    },
    options: [
      { en: '15 m/s²', hi: '15 m/s²' },
      { en: '150 m/s²', hi: '150 m/s²' },
      { en: '1.5 m/s²', hi: '1.5 m/s²' },
      { en: '1,400 m/s²', hi: '1,400 m/s²' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Use Newton’s 2nd Law: a = F ÷ m.',
      hi: 'न्यूटन के दूसरे नियम a = F ÷ m का उपयोग करें।',
    },
    explanation: {
      en: 'a = 1,500 N ÷ 100 kg = 15 m/s².',
      hi: 'a = 1,500 N ÷ 100 kg = 15 m/s²।',
    },
  },
  {
    id: 'q-r6',
    subject: 'rockets',
    difficulty: 'advanced',
    question: {
      en: 'Why does a rocket launch pad need less thrust on the Moon than on Earth?',
      hi: 'चंद्रमा पर रॉकेट लॉन्च करने के लिए पृथ्वी से कम थ्रस्ट क्यों चाहिए?',
    },
    options: [
      { en: 'Lower gravity and no air drag on the Moon', hi: 'चंद्रमा पर कम गुरुत्वाकर्षण है और हवा का घर्षण नहीं है' },
      { en: 'Rockets shrink on the Moon', hi: 'चंद्रमा पर रॉकेट छोटे हो जाते हैं' },
      { en: 'Moon rockets run on ice', hi: 'चंद्रमा के रॉकेट बर्फ से चलते हैं' },
      { en: 'Space is closer to the Sun there', hi: 'वहाँ अंतरिक्ष सूर्य के पास है' },
    ],
    correctIndex: 0,
    hint: {
      en: 'Compare weight (m × g) and air resistance on both worlds.',
      hi: 'दोनों जगह पर वजन (m × g) और हवा के प्रतिरोध की तुलना करें।',
    },
    explanation: {
      en: 'Because Moon gravity is only ~1.62 m/s² and there is no atmosphere, rockets need far less force to escape.',
      hi: 'चंद्रमा का गुरुत्वाकर्षण केवल 1.62 m/s² है और वहाँ हवा भी नहीं है, इसलिए कम बल से ही उड़ान हो जाती है।',
    },
  },
];

export const BADGES: BadgeDef[] = [
  {
    id: 'first-spark',
    title: { en: 'First Spark', hi: 'पहली चिंगारी' },
    description: { en: 'Lit your first working circuit bulb.', hi: 'पहला सफल सर्किट बल्ब जलाया।' },
    subject: 'circuits',
    color: 'amber',
  },
  {
    id: 'insulator-detective',
    title: { en: 'Safety Detective', hi: 'सुरक्षा जासूस' },
    description: { en: 'Tested an insulator vs conductor material.', hi: 'सुचालक और कुचालक का परीक्षण किया।' },
    subject: 'circuits',
    color: 'amber',
  },
  {
    id: 'moon-walker',
    title: { en: 'Moon Hopper', hi: 'मून हॉपर' },
    description: { en: 'Measured gravity fall time on the Moon.', hi: 'चंद्रमा पर गिरने का समय मापा।' },
    subject: 'gravity',
    color: 'sky',
  },
  {
    id: 'galileo-star',
    title: { en: 'Galileo Junior', hi: 'जूनियर गैलीलियो' },
    description: { en: 'Compared two masses inside a vacuum.', hi: 'वैक्यूम में दो द्रव्यमानों की तुलना की।' },
    subject: 'gravity',
    color: 'sky',
  },
  {
    id: 'liftoff-hero',
    title: { en: 'Liftoff Hero', hi: 'लिफ्टऑफ हीरो' },
    description: { en: 'Achieved your first rocket liftoff.', hi: 'अपना पहला रॉकेट लॉन्च सफल किया।' },
    subject: 'rockets',
    color: 'violet',
  },
  {
    id: 'space-pioneer',
    title: { en: 'Karman Pioneer', hi: 'कार्मैन पायनियर' },
    description: { en: 'Crossed 100 km into outer space.', hi: '100 किमी पार कर अंतरिक्ष में पहुँचे।' },
    subject: 'rockets',
    color: 'violet',
  },
  {
    id: 'quiz-whiz',
    title: { en: 'Quiz Whiz', hi: 'क्विज़ चैंपियन' },
    description: { en: 'Scored 80% or higher on an adaptive quiz.', hi: 'क्विज़ में 80% या अधिक अंक प्राप्त किए।' },
    subject: 'general',
    color: 'emerald',
  },
  {
    id: 'mission-master',
    title: { en: 'Quest Commander', hi: 'क्वेस्ट कमांडर' },
    description: { en: 'Completed 3 or more STEM missions.', hi: '3 या अधिक STEM मिशन पूरे किए।' },
    subject: 'general',
    color: 'purple',
  },
];

export function getBuiltinNovaReply(
  question: string,
  language: Language,
  mode: 'hint' | 'explain',
  context: string
): string {
  const q = question.toLowerCase();

  if (q.includes('circuit') || q.includes('bulb') || q.includes('wire') || q.includes('switch') || q.includes('बल्ब') || q.includes('सर्किट') || q.includes('बिजली')) {
    if (language === 'hi') {
      return mode === 'hint'
        ? 'बढ़िया सवाल! 💡 ज़रा सोचो: बिजली को बैटरी से निकलकर वापस बैटरी तक जाने के लिए एक गोल रास्ता (लूप) चाहिए। क्या तुम्हारे तीनों तार जुड़े हैं, स्विच ON है, और तार सुचालक धातु का है?'
        : 'एक सर्किट बिल्कुल ट्रेन की गोल पटरी जैसा होता है! बैटरी ऊर्जा देती है, तांबे के तार रास्ता बनाते हैं, स्विच पुल की तरह खुलता-बंद होता है और बल्ब उस ऊर्जा को रोशनी में बदल देता है।';
    }
    return mode === 'hint'
      ? 'Great question! Picture electricity like toy cars on a loop track. For the bulb to shine, ask yourself: are all three wires connected, is the bridge (switch) closed, and is the wire made of a conductor?'
      : 'A circuit is a complete loop path for electric current! The battery gives the push (voltage), copper wires carry the electrons smoothly, the switch opens or closes the path, and the bulb turns that energy into warm light.';
  }

  if (q.includes('gravity') || q.includes('moon') || q.includes('mars') || q.includes('drop') || q.includes('गुरुत्वाकर्षण') || q.includes('चंद्रमा') || q.includes('मंगल')) {
    if (language === 'hi') {
      return mode === 'hint'
        ? 'शानदार जिज्ञासा! 🌍 किसी वस्तु को अलग-अलग ग्रहों पर गिराने से पहले सोचो: पृथ्वी सबसे भारी है, फिर मंगल, और चंद्रमा सबसे छोटा। जहाँ खींचने वाला बल ज़्यादा होगा, वहाँ समय कम लगेगा या ज़्यादा?'
        : 'गुरुत्वाकर्षण वह अदृश्य खिंचाव है जो द्रव्यमान वाली चीज़ों को पास खींचता है। पृथ्वी (9.81 m/s²) सबसे तेज़ खींचती है, मंगल (3.72 m/s²) धीमा, और चंद्रमा (1.62 m/s²) सबसे हल्का! वैक्यूम में सभी वस्तुएँ एक साथ गिरती हैं।';
    }
    return mode === 'hint'
      ? 'Awesome curiosity! Before you drop the object, compare the sizes of Earth, Mars, and the Moon. If a world pulls harder downward, will the object take less time or more time to hit the ground?'
      : 'Gravity is the pulling force between objects with mass. Earth pulls at 9.81 m/s², Mars at 3.72 m/s², and the Moon at just 1.62 m/s². Without air drag, heavy and light objects accelerate at the exact same rate!';
  }

  if (q.includes('rocket') || q.includes('thrust') || q.includes('fuel') || q.includes('newton') || q.includes('रॉकेट') || q.includes('थ्रस्ट') || q.includes('ईंधन')) {
    if (language === 'hi') {
      return mode === 'hint'
        ? 'तैयार हो पायलट? 🚀 रॉकेट में दो ताकतें आपस में मुकाबला करती हैं—नीचे खींचने वाला वजन और ऊपर धकेलने वाला थ्रस्ट। अगर रॉकेट लॉन्च पैड से न उठे, तो तुम्हें किसे बढ़ाना या घटाना चाहिए?'
        : 'रॉकेट न्यूटन के नियमों पर चलते हैं! नीचे गर्म गैस निकालने से ऊपर की ओर थ्रस्ट बनता है। सूत्र a = F ÷ m बताता है कि जब थ्रस्ट बढ़ता है या ईंधन जलने से रॉकेट हल्का होता है, तो त्वरण (acceleration) तेज़ हो जाता है।';
    }
    return mode === 'hint'
      ? 'Ready for launch, pilot? Two forces battle on the launchpad: downward weight and upward thrust. If your rocket stays grounded, try asking whether thrust is bigger than weight—or if reducing mass helps!'
      : 'Rockets follow Newton’s laws! Pushing hot gas downward creates upward thrust. Using F = m × a, once thrust beats weight the rocket accelerates upward—and as fuel burns away, the lighter rocket zooms even faster!';
  }

  if (q.includes('insulator') || q.includes('rubber') || q.includes('copper') || q.includes('conductor') || q.includes('तांबा') || q.includes('रबर')) {
    if (language === 'hi') {
      return mode === 'hint'
        ? 'ज़रा सोचो: बिजली के तारों को हम सुरक्षित रूप से क्यों छू सकते हैं? अंदर कौन-सा पदार्थ बिजली ले जाता है और बाहर कौन-सा पदार्थ उसे रोकता है?'
        : 'तांबा (copper) एक सुचालक है जो इलेक्ट्रॉनों को आसानी से जाने देता है, जबकि रबर (rubber) एक कुचालक है जो बिजली को रोककर हमारी सुरक्षा करता है।';
  }
    return mode === 'hint'
      ? 'Think about a phone charger cable! Why can you hold the outside safely while electricity zips inside? Which material lets electrons travel freely?'
      : 'Conductors like copper let electric charges glide easily, while insulators like rubber block them tightly. Together, they power gadgets safely!';
  }

  if (language === 'hi') {
    return mode === 'hint'
      ? `मैं अभी "${context}" विषय में तुम्हारी मदद कर रहा हूँ! एक छोटा संकेत: पहले लैब में एक चीज़ बदलो और देखो कि संख्याएँ (result) कैसे बदलती हैं। तुम सर्किट, गुरुत्वाकर्षण या रॉकेट के बारे में पूछ सकते हो!`
      : `विज्ञान का मतलब है प्रयोग करना और सवाल पूछना! तुम अभी "${context}" में हो। मुझसे सर्किट, ओम्स नियम, पृथ्वी-चंद्रमा गुरुत्वाकर्षण, या रॉकेट के थ्रस्ट और न्यूटन के नियमों के बारे में पूछो!`;
  }

  return mode === 'hint'
    ? `I’m cheering you on in ${context}! Try this science trick: change just ONE slider or switch at a time, predict what happens, and watch the live numbers. You can also ask me about circuits, gravity, or rockets!`
    : `Real scientists learn by testing ideas! Right now you are exploring ${context}. Ask me about how bulbs light up, why the Moon has weaker gravity, or how thrust beats mass in a rocket launch!`;
}
