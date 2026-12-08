/**
 * HotGraphic DISC — Structured Bilingual Psychometric Knowledge Base (AR + EN)
 * - 4 Core DISC Dimensions (D, I, S, C) with colors, pace, priority, needs, emotions, fears
 * - 12 Behavioral Blend Archetypes (D, Di, Dc, I, Id, Is, S, Si, Sc, C, Cd, Cs)
 * - 6-Level Word Sketch Intensity Matrix (Levels 1..6) for Adapted & Natural charts
 * - 12 Behavioral Tendencies definitions
 * - 4-Arena Adaptability Reference (Work, Sales/Service, Social, Learning)
 * 100% original bilingual HotGraphic phrasing (with accurate Arabic psychology terminology).
 */

export const DISC_COLORS = {
  D: { hex: "#DC2626", soft: "#FEF2F2", labelAr: "الحازم / القيادي (D)", labelEn: "Dominance (D)" },
  I: { hex: "#EAB308", soft: "#FEFCE8", labelAr: "المؤثر / الاجتماعي (I)", labelEn: "Influence (I)" },
  S: { hex: "#16A34A", soft: "#F0FDF4", labelAr: "الثابت / الداعم (S)", labelEn: "Steadiness (S)" },
  C: { hex: "#2563EB", soft: "#EFF6FF", labelAr: "الدقيق / التحليلي (C)", labelEn: "Conscientiousness (C)" }
};

export const CORE_STYLES = {
  D: {
    key: "D",
    color: "#DC2626",
    en: {
      name: "Dominance",
      short: "Driver / Results-Focused",
      directness: "Direct",
      openness: "Guarded",
      pace: "Faster-paced",
      priority: "Task-oriented",
      focus: "Problems & Challenges",
      needs: "Authority, autonomy, meaningful challenges to solve",
      emotions: "Impatience, urgency, frustration when slowed down",
      fears: "Losing control or being taken advantage of",
      strength: "Decisive problem solver & action driver",
      overextended: "Focusing on targets at the expense of people's feelings",
      descriptors: ["Decisive", "Results-Oriented", "Direct", "Competitive", "Bold", "Innovative", "Persistent", "Problem Solver", "Independent"],
      atWork: ["Gauge risks realistically before big leaps", "Pause to listen to teammates' input", "Explain the 'why' behind fast decisions", "Balance speed with clear standards"],
      inSales: ["Be prepared, brief, and get straight to the ROI", "Present 2–3 clear options and let them decide", "Focus on goals, speed, and measurable wins", "Avoid small talk and unnecessary repetition"],
      inSocial: ["Respect their time and speak candidly", "Listen to their ideas and acknowledge achievements", "Show confidence and openness without rambling"],
      inLearning: ["Prefers fast-paced, goal-driven, practical learning", "Thrives with self-directed projects and clear targets", "Gets bored by overly slow theory without application"]
    },
    ar: {
      name: "الحازم القيادي",
      short: "موجه نحو النتائج والحسم",
      directness: "مباشر",
      openness: "متحفظ (عملي)",
      pace: "سريع الوتيرة",
      priority: "مركّز على المهام والنتائج",
      focus: "التحديات وحل المشكلات",
      needs: "الاستقلالية، الصلاحية، وتحديات كبرى لإنجازها",
      emotions: "نفاد الصبر والاستعجال عند البطء",
      fears: "فقدان السيطرة أو التعرض للاستغلال",
      strength: "حلّال مشكلات حاسم ومحرك قوي للإنجاز",
      overextended: "الانشغال بالأهداف على حساب مشاعر الآخرين",
      descriptors: ["حاسم", "موجه للنتائج", "مباشر", "تنافسي", "جريء", "مبتكر", "مثابر", "حلّال مشكلات", "مستقل"],
      atWork: ["تقييم المخاطر بواقعية قبل القرارات السريعة", "إشراك الفريق والاستماع لمساهماتهم قبل الحسم", "توضيح أسباب القرارات للآخرين لكسب دعمهم", "الموازنة بين السرعة والالتزام بالضوابط"],
      inSales: ["كن مستعداً ومختصراً وادخل مباشرة في العائد والنتيجة", "قدّم خيارين أو ثلاثة واضحين ودعه يختار بنفسه", "اربط الحل بأهدافه ومكاسبه العملية القابلة للقياس", "تجنب الإطالة والحديث الجانبي غير المثمر"],
      inSocial: ["احترم وقته وتحدث معه بصراحة ووضوح", "استمع لمقترحاته وقدّر إنجازاته بصدق", "كن واثقاً ومنفتحاً دون إطالة مملة"],
      inLearning: ["يفضّل التعلم السريع والعملي المرتبط بنتائج واضحة", "ينجح في التعلم الذاتي والمشاريع التطبيقية المستقلة", "يشعر بالملل من الوتيرة البطيئة أو الشرح النظري المطوّل"]
    }
  },
  I: {
    key: "I",
    color: "#EAB308",
    en: {
      name: "Influence",
      short: "Inspiring / People-Focused",
      directness: "Direct",
      openness: "Open",
      pace: "Faster-paced",
      priority: "People-oriented",
      focus: "People & Communication",
      needs: "Social warmth, recognition, enthusiastic collaboration",
      emotions: "Optimism, expressive excitement, trust",
      fears: "Social rejection, being ignored, or loss of approval",
      strength: "Encourager, persuader, and team energizer",
      overextended: "Speaking impulsively or overcommitting without organizing",
      descriptors: ["Enthusiastic", "Persuasive", "Optimistic", "Sociable", "Inspiring", "Warm", "Confident", "Creative", "Trusting"],
      atWork: ["Prioritize key tasks and write commitments down", "Follow through to completion before jumping to new ideas", "Balance enthusiasm with objective facts and deadlines"],
      inSales: ["Start warmly, build rapport, and share engaging stories", "Focus on the big picture and how it makes them shine", "Use real testimonials and keep energy upbeat", "Summarize clear next steps in writing together"],
      inSocial: ["Bring positive energy and genuinely listen to their stories", "Offer sincere, personal appreciation and recognition", "Keep conversations lively and avoid gloomy nitpicking"],
      inLearning: ["Loves interactive group workshops and discussion", "Responds strongly to praise, encouragement, and variety", "Benefits from clear milestones and reminders so time doesn't slip"]
    },
    ar: {
      name: "المؤثر الاجتماعي",
      short: "ملهم وموجه نحو الناس",
      directness: "مباشر",
      openness: "منفتح (اجتماعي)",
      pace: "سريع الوتيرة",
      priority: "مركّز على العلاقات والناس",
      focus: "التواصل وبناء العلاقات",
      needs: "التقدير الاجتماعي، التفاعل الإيجابي، والبيئة الودية",
      emotions: "التفاؤل، الحماس الظاهر، والثقة بالناس",
      fears: "الرفض الاجتماعي أو التجاهل أو فقدان القبول",
      strength: "مشجّع ومقنع وصانع طاقة إيجابية للفريق",
      overextended: "التحدث بعفوية زائدة أو التشتت عن متابعة التفاصيل",
      descriptors: ["متحمس", "مقنع", "متفائل", "اجتماعي", "ملهم", "ودود", "واثق", "مبدع", "متعاون"],
      atWork: ["ترتيب الأولويات وتدوين الالتزامات والمواعيد كتابةً", "إتمام المهام حتى النهاية قبل الانتقال لأفكار جديدة", "موازنة الحماس العاطفي بالحقائق والموضوعية"],
      inSales: ["ابدأ بروح ودية وشارك قصص نجاح واقعية ومُلهمة", "ركّز على الصورة الكبيرة وكيف يبرز الحل نجاحه", "قدّم شهادات عملاء وتجارب حقيقية بأسلوب حيوي", "لخّص خطوات التنفيذ التالية بوضوح معه"],
      inSocial: ["شاركهم الحماس واستمع لقصصهم وتجاربهم باهتمام", "قدّم لهم تقديراً شخصياً صادقاً ومباشراً", "اجعل الجلسة إيجابية وتجنب الغرق في النقد السلبي"],
      inLearning: ["يستمتع بالتعلم الجماعي التفاعلي والنقاشات الحية", "يتحفز بالمديح والتشجيع وتنوّع الأنشطة", "يستفيد من جدول واضح يحدد ماذا ينجز ومتى حتى لا يتأخر"]
    }
  },
  S: {
    key: "S",
    color: "#16A34A",
    en: {
      name: "Steadiness",
      short: "Supportive / Stability-Focused",
      directness: "Indirect",
      openness: "Open",
      pace: "Slower-paced",
      priority: "People-oriented",
      focus: "Pace, Harmony & Consistency",
      needs: "Stability, sincere relationships, clear step-by-step plans",
      emotions: "Patience, calm composure, holding feelings inside",
      fears: "Sudden disruption, conflict, or loss of security",
      strength: "Loyal supporter, calm listener, and reliable team anchor",
      overextended: "Saying 'yes' too often or delaying necessary change",
      descriptors: ["Patient", "Loyal", "Good Listener", "Calm", "Sincere", "Dependable", "Team Player", "Steady", "Supportive"],
      atWork: ["Practice saying 'no' politely when overloaded", "Voice expectations and concerns early before tension builds", "Explore new methods gradually instead of clinging to old habits"],
      inSales: ["Build genuine trust slowly in a warm, zero-pressure tone", "Show step-by-step how your solution reduces risk", "Give clear personal assurances and steady follow-up", "Explain how it positively helps their team and family"],
      inSocial: ["Keep a calm, friendly pace and avoid confrontation", "Give sincere, specific praise privately", "Show consistent loyalty and minimize sudden surprises"],
      inLearning: ["Excels with step-by-step instructions and clear outcomes", "Shows great patience for technical follow-through and notes", "Benefits from supportive feedback that isn't harsh or personal"]
    },
    ar: {
      name: "الثابت الداعم",
      short: "هادئ وموجه نحو الاستقرار والفريق",
      directness: "غير مباشر (هادئ)",
      openness: "منفتح (ودود)",
      pace: "هادئ ومنتظم الوتيرة",
      priority: "مركّز على العلاقات والانسجام",
      focus: "الوتيرة المستقرة والعمل الجماعي",
      needs: "الاستقرار، الأنظمة الواضحة، والعلاقات الصادقة الآمنة",
      emotions: "الصبر، الهدوء، وكتمان الانفعالات تجنباً للتوتر",
      fears: "التغيير المفاجئ أو الصراع أو فقدان الأمان",
      strength: "داعم مخلص ومستمع ممتاز وركيزة يعتمد عليها الفريق",
      overextended: "الموافقة على طلبات فوق طاقته أو التأخر في تقبل التغيير",
      descriptors: ["صبور", "مخلص", "مستمع جيد", "هادئ", "صادق", "موثوق", "لاعب فريق", "ثابت", "داعم"],
      atWork: ["التدرّب على قول (لا) بلباقة عند ازدحام الالتزامات", "التعبير المبكر عن الاحتياجات والتوقعات قبل تراكم الضغط", "الانفتاح التدريجي على أساليب جديدة ومختصرة في العمل"],
      inSales: ["ابنِ الثقة والمصداقية بهدوء ودون أي ضغط أو استعجال", "وضّح خطوة بخطوة كيف يقلل الحل المخاطر ويحمي الاستقرار", "قدّم تأكيدات واقعية ومتابعة منتظمة ومطمئنة", "بيّن أثر الحل الإيجابي على فريقه وعلاقاته"],
      inSocial: ["حافظ على جو مريح وودود وتجنب الجدل الحاد", "قدّره بمديح صادق ومحدد على انفراد", "امنحه الاستقرار والوضوح وتجنب المفاجآت المربكة"],
      inLearning: ["يتفوق مع التعليمات الواضحة المتسلسلة والنتائج المحددة", "يُظهر صبراً ممتازاً في المتابعة وتدوين الملاحظات", "يحتاج ملاحظات تطويرية لطيفة لا تُشعره بالنقد الشخصي"]
    }
  },
  C: {
    key: "C",
    color: "#2563EB",
    en: {
      name: "Conscientiousness",
      short: "Analytical / Quality-Focused",
      directness: "Indirect",
      openness: "Guarded",
      pace: "Slower-paced",
      priority: "Task-oriented",
      focus: "Standards, Logic & Procedures",
      needs: "Clear standards, verified facts, time to analyze thoroughly",
      emotions: "Caution, analytical concern, desire for accuracy",
      fears: "Making mistakes, sloppy standards, or unfair criticism",
      strength: "Strategic organizer, quality guardian, and critical thinker",
      overextended: "Over-analyzing decisions or striving for perfection past deadlines",
      descriptors: ["Accurate", "Analytical", "Precise", "Systematic", "Objective", "Diplomatic", "Detailed", "Fact-Finder", "Compliant with Standards"],
      atWork: ["Set realistic 'good-enough' deadlines for routine items", "Share your expertise openly rather than doing everything solo", "Separate constructive feedback on a process from personal worth"],
      inSales: ["Arrive well-prepared with written data, pros & cons, and logic", "Greet politely then move cleanly to substance and proof", "Allow time to think and verify — never push for a rushed 'yes'", "Follow through precisely on every single detail promised"],
      inSocial: ["Communicate politely, logically, and respect personal boundaries", "Appreciate their thoughtful analysis privately", "Prove reliability through consistent actions rather than hype"],
      inLearning: ["Thrives in structured self-study, online courses, and deep research", "Needs clear objectives, logical frameworks, and evidence", "Watch out for getting stuck in minor details under tight timelines"]
    },
    ar: {
      name: "الدقيق التحليلي",
      short: "منظم وموجه نحو الجودة والمنطق",
      directness: "غير مباشر (متأنٍ)",
      openness: "متحفظ (موضوعي)",
      pace: "هادئ ومتأني الوتيرة",
      priority: "مركّز على المهام والمعايير",
      focus: "الإجراءات والدقة والتحليل",
      needs: "معايير واضحة، بيانات موثقة، ووقت كافٍ للتحقق",
      emotions: "الحذر، التأني، والحرص الشديد على الصواب",
      fears: "الوقوع في الخطأ أو النقد غير الموضوعي أو فقدان الجودة",
      strength: "منظّم دقيق ومفكر نقدي وحارس لجودة المخرجات",
      overextended: "التحليل المفرط أو البحث عن الكمال على حساب الوقت",
      descriptors: ["دقيق", "تحليلي", "متقن", "منهجي", "موضوعي", "دبلوماسي", "مفصّل", "باحث عن الحقائق", "ملتزم بالمعايير"],
      atWork: ["وضع مواعيد واقعية والتركيز على المثالية في الأولويات القصوى فقط", "مشاركة الخبرة مع الفريق وتفويض بعض التفاصيل", "فصل النقد الموجّه لإجراء العمل عن التقييم الشخصي"],
      inSales: ["استعد ببيانات مكتوبة ومنطق واضح وإيجابيات وسلبيات كاملة", "ابدأ بتحية مهذبة ثم انتقل مباشرة لصلب الموضوع والحقائق", "امنحه وقتاً للتفكير والمراجعة ولا تضغط عليه لقرار متسرع", "نفّذ بدقة كل تفصيل وعدت به لبناء ثقة راسخة"],
      inSocial: ["تواصل بلباقة ومنطق واحترم مساحته الشخصية", "قدّر عمق تفكيره وجودة تنظيمه بشكل خاص", "أثبت له مصداقيتك بالأفعال والالتزام لا بالمبالغة اللفظية"],
      inLearning: ["يبدع في التعلم المنظم والدراسة الذاتية والدورات العميقة", "يفضّل وجود أهداف واضحة وأسس منطقية ومصادر موثقة", "يحتاج الانتباه لعدم الغرق في التفاصيل الثانوية عند ضيق الوقت"]
    }
  }
};

export const STYLE_ARCHETYPES = {
  D:  { en: "Commander", ar: "القائد الحاسم", summaryEn: "Decisive, bold, and results-driven; thrives when taking ownership of ambitious targets.", summaryAr: "حاسم، جريء، وموجّه نحو النتائج؛ يتألق عند قيادة التحديات الكبرى وصناعة القرار السريع." },
  Di: { en: "Trailblazer", ar: "الرائد المحفّز", summaryEn: "High-energy driver who blends bold ambition with persuasive people charisma.", summaryAr: "محرّك عالي الطاقة يجمع بين الطموح الجريء والقدرة العالية على إلهام الناس وإقناعهم." },
  Dc: { en: "Strategist", ar: "الاستراتيجي الصارم", summaryEn: "Combines strong results focus with high technical standards and sharp logic.", summaryAr: "يجمع بين الحسم السريع نحو الأهداف والالتزام الصارم بالمعايير والمنطق الدقيق." },
  I:  { en: "Energizer", ar: "المُلهم الاجتماعي", summaryEn: "Warm, optimistic communicator who builds momentum, relationships, and creative enthusiasm.", summaryAr: "متواصل دافئ ومتفائل يصنع الحماس ويبني العلاقات بسهولة ويبث الروح الإيجابية في المكان." },
  Id: { en: "Catalyst", ar: "المبادر المؤثر", summaryEn: "Charismatic action-starter who persuades people and pushes bold ideas into motion.", summaryAr: "صاحب حضور مؤثر ومبادرة سريعة، يجمع بين الإقناع الاجتماعي والاندفاع نحو التنفيذ." },
  Is: { en: "Harmonizer", ar: "المقرّب الودود", summaryEn: "Warm, approachable relationship builder who creates trust, friendliness, and team unity.", summaryAr: "باني علاقات دافئ وقريب من الناس، يصنع أجواءً مريحة من الثقة والود والتعاون." },
  S:  { en: "Anchor", ar: "الركيزة الثابتة", summaryEn: "Calm, dependable, and loyal supporter who brings patience, balance, and consistency.", summaryAr: "هادئ، مخلص، وموثوق؛ يمنح الفريق توازناً واستقراراً ومتابعة صبورة لا تنقطع." },
  Si: { en: "Supporter", ar: "الداعم الودود", summaryEn: "Warm, empathetic team player who blends loyal reliability with approachable charm.", summaryAr: "لاعب فريق ودود ومتعاطف يجمع بين الإخلاص الهادئ واللطف الاجتماعي في كسب القلوب." },
  Sc: { en: "Planner", ar: "المخطط المتزن", summaryEn: "Patient, methodical, and dependable; blends steady follow-through with careful precision.", summaryAr: "صبور، منهجي، وموثوق؛ يجمع بين المتابعة الهادئة المستقرة والدقة العالية في التخطيط والجودة." },
  C:  { en: "Analyst", ar: "المحلل الدقيق", summaryEn: "Systematic, objective, and quality-focused; ensures logic, accuracy, and excellence.", summaryAr: "منهجي، موضوعي، وحريص على الإتقان؛ يضمن سلامة المنطق وجودة المخرجات وخلوّها من الأخطاء." },
  Cd: { en: "Architect", ar: "المهندس الحاسم", summaryEn: "Combines deep analytical rigor with determined execution to solve tough problems.", summaryAr: "يجمع بين الدقة التحليلية العميقة والإصرار العملي لحل أعقد المشكلات بكفاءة عالية." },
  Cs: { en: "Specialist", ar: "الخبير المنهجي", summaryEn: "Calm, thorough, and reliable expert who builds durable systems with steady precision.", summaryAr: "خبير هادئ ومتقن يبني أنظمة راسخة ومستقرة ويجمع بين دقة المعايير والالتزام الهادئ." }
};

/**
 * 6-Level Word Sketch Intensity Table (1 = lowest intensity, 6 = highest intensity)
 */
export const WORD_SKETCH = {
  D: {
    6: { en: ["Daring", "Decisive", "Demanding", "Bold", "Commanding"], ar: ["جريء جداً", "حاسم", "عالي المطالب", "قيادي قوي", "مباشر بقوة"] },
    5: { en: ["Adventurous", "Direct", "Forceful", "Risk-Taker"], ar: ["مغامر", "مباشر", "قوي الحضور", "مُقدم على التحدي"] },
    4: { en: ["Assertive", "Competitive", "Determined", "Self-Reliant"], ar: ["حازم", "تنافسي", "مصمم", "معتمد على ذاته"] },
    3: { en: ["Moderate", "Calculated Risk", "Questioning", "Balanced"], ar: ["متوازن", "مخاطرة محسوبة", "متسائل", "مرن في الحسم"] },
    2: { en: ["Mild", "Consensus-Seeking", "Unobtrusive", "Weighs Pros/Cons"], ar: ["هادئ الطرح", "يبحث عن التوافق", "غير متسلط", "يوازن الخيارات"] },
    1: { en: ["Agreeing", "Cautious", "Modest", "Restrained"], ar: ["متعاون", "حذر", "متواضع", "متحفظ عن المواجهة"] }
  },
  I: {
    6: { en: ["Enthusiastic", "Persuasive", "Optimistic", "Expressive", "Magnetic"], ar: ["متحمس جداً", "مقنع", "متفائل", "معبّر", "جذاب الحضور"] },
    5: { en: ["Charming", "Influential", "Sociable", "Trusting"], ar: ["ودود وجذاب", "مؤثر", "اجتماعي", "يثق بالناس"] },
    4: { en: ["Confident", "Friendly", "Generous", "Poised"], ar: ["واثق", "لطيف", "كريم المشاعر", "لَبق"] },
    3: { en: ["Controlled", "Discerning", "Rational", "Reflective"], ar: ["متزن التعبير", "انتقائي", "عقلاني", "متأمل"] },
    2: { en: ["Contemplative", "Factual", "Logical", "Reserved"], ar: ["تأملي", "واقعي", "منطقي", "متحفظ اجتماعياً"] },
    1: { en: ["Introspective", "Quiet", "Private", "Skeptical"], ar: ["عميق الصمت", "هادئ جداً", "كتوم", "لا يثق قبل التحقق"] }
  },
  S: {
    6: { en: ["Calming", "Loyal", "Patient", "Peaceful", "Team Anchor"], ar: ["مهدّئ للأجواء", "مخلص جداً", "صبور", "مسالم", "ركيزة الفريق"] },
    5: { en: ["Consistent", "Cooperative", "Relaxed", "Steady"], ar: ["ثابت", "متعاون", "مرتاح وهادئ", "منتظم الوتيرة"] },
    4: { en: ["Composed", "Deliberate", "Stable", "Dependable"], ar: ["متزن", "متأنٍ", "مستقر", "يُعتمد عليه"] },
    3: { en: ["Alert", "Flexible", "Adaptable", "Mobile"], ar: ["يقظ", "مرن", "قابل للتكيّف", "متحرك حسب الحاجة"] },
    2: { en: ["Energetic", "Restless", "Fast-Moving", "Change-Ready"], ar: ["نشيط الوتيرة", "ملول من البطء", "سريع الحركة", "يميل للتغيير"] },
    1: { en: ["Change-Driven", "Impatient", "Spontaneous", "Urgent"], ar: ["محب للتغيير السريع", "قليل الصبر", "عفوي", "عاجل الإيقاع"] }
  },
  C: {
    6: { en: ["Accurate", "Exacting", "Fact-Finder", "Precise", "Systematic"], ar: ["دقيق للغاية", "متقن", "باحث عن الحقائق", "منهجي", "عالي المعايير"] },
    5: { en: ["Conscientious", "Courteous", "Focused", "High Standards"], ar: ["ضميري ومتقن", "مهذّب", "شديد التركيز", "ملتزم بالجودة"] },
    4: { en: ["Analytical", "Diplomatic", "Thoughtful", "Tactful"], ar: ["تحليلي", "دبلوماسي", "مدروس", "لَبق ومنظم"] },
    3: { en: ["Independent", "Self-Assured", "Persistent", "Practical"], ar: ["مستقل الرأي", "واثق", "مثابر", "عملي"] },
    2: { en: ["Autonomous", "Firm", "Big-Picture", "Unconventional"], ar: ["ذاتي القرار", "صلب", "يركّز على الصورة العامة", "غير مقيد بالروتين"] },
    1: { en: ["Fearless", "Unbound", "Spontaneous", "Rule-Challenging"], ar: ["جريء جداً", "متحرر من القيود", "مرتجل", "يتحدى الإجراءات التقليدية"] }
  }
};

/**
 * 12 Behavioral Tendencies (matches the exact structure Nasser loved — 100% original bilingual descriptors)
 */
export const BEHAVIORAL_TENDENCIES_META = [
  {
    key: "change_orientation",
    enName: "Change Orientation",
    arName: "التعامل مع التغيير",
    leftEn: "Drives Change", rightEn: "Cautious with Change",
    leftAr: "يقود التغيير بسرعة", rightAr: "متأنٍ تجاه التغيير",
    descEn: "How quickly you embrace vs. carefully evaluate organizational or routine changes.",
    descAr: "مدى سرعتك في تبنّي التغيير مقابل تفضيلك لدراسته والتدرّج فيه."
  },
  {
    key: "decision_style",
    enName: "Careful Decision Making",
    arName: "أسلوب اتخاذ القرار",
    leftEn: "Quick / Intuitive", rightEn: "Careful / Analytical",
    leftAr: "سريع وحدسي", rightAr: "حذر وتحليلي",
    descEn: "Whether you decide rapidly on momentum or weigh risks and pros/cons first.",
    descAr: "هل تحسم القرار بسرعة وبديهة أم توازن المخاطر والإيجابيات والسلبيات أولاً."
  },
  {
    key: "prioritizing",
    enName: "Prioritizing",
    arName: "ترتيب الأولويات",
    leftEn: "Results First", rightEn: "Standards & Rules",
    leftAr: "النتائج أولاً", rightAr: "المعايير والقواعد",
    descEn: "How you order tasks — chasing end results vs. following structured standards.",
    descAr: "كيف ترتّب مهامك بين التركيز على النتيجة النهائية أو الالتزام بالهيكل والمعايير."
  },
  {
    key: "work_process",
    enName: "Work Process Alignment",
    arName: "منهجية المتابعة والتنفيذ",
    leftEn: "Accuracy Focus", rightEn: "Consistency Focus",
    leftAr: "التركيز على الدقة", rightAr: "التركيز على الاستمرارية",
    descEn: "Whether follow-through prioritizes spotless exactness or steady predictable rhythm.",
    descAr: "هل يتركّز أسلوب متابعتك على دقة التفاصيل أم على وتيرة ثابتة ومنتظمة."
  },
  {
    key: "reasoning",
    enName: "Reasoning Style",
    arName: "أسلوب التفكير والاستدلال",
    leftEn: "Intuition-Based", rightEn: "Evidence-Based",
    leftAr: "قائم على الحدس", rightAr: "قائم على الأدلة",
    descEn: "How you think through challenges — gut feel & people sense vs. proof & data.",
    descAr: "كيف تحل المشكلات بين الاعتماد على الشعور والحدس أم الأدلة والبيانات."
  },
  {
    key: "building_rapport",
    enName: "Building Rapport",
    arName: "بناء الألفة والتواصل",
    leftEn: "Task / Results-Focused", rightEn: "Relationship-Focused",
    leftAr: "مركّز على المهمة", rightAr: "مركّز على العلاقة",
    descEn: "Your primary opening focus when interacting with coworkers or clients.",
    descAr: "أولويتك عند التواصل مع الزملاء والعملاء بين إنجاز المهمة أو توثيق العلاقة."
  },
  {
    key: "self_reliance",
    enName: "Teamwork vs. Direction",
    arName: "العمل الجماعي مقابل التوجيه",
    leftEn: "Collaborative", rightEn: "Independent / Directive",
    leftAr: "تعاوني وتشاركي", rightAr: "مستقل وتوجيهي",
    descEn: "Whether you prefer reaching outcomes together or taking solo command.",
    descAr: "هل تفضّل الوصول للنتائج بالتعاون الجماعي أم بالقيادة المستقلة والحسم الفردي."
  },
  {
    key: "openness",
    enName: "Expressing Openness",
    arName: "أسلوب الانفتاح والتعبير",
    leftEn: "Structured & Guarded", rightEn: "Social & Expressive",
    leftAr: "منظم ومتحفظ", rightAr: "اجتماعي ومعبّر",
    descEn: "Where you feel most comfortable expressing ideas — structured logic vs. warm social sharing.",
    descAr: "أين تشعر بأكبر راحة في التعبير: عبر البيانات والمنطق أم عبر التفاعل الاجتماعي المفتوح."
  },
  {
    key: "accuracy",
    enName: "Quality Orientation",
    arName: "معيار الجودة والإتقان",
    leftEn: "Predictability", rightEn: "High Precision",
    leftAr: "الاستقرار والموثوقية", rightAr: "الدقة المتناهية",
    descEn: "Balancing dependable predictability with meticulous error-free precision.",
    descAr: "الموازنة بين استقرار الأداء الموثوق وبين التدقيق المتناهي في كل تفصيل."
  },
  {
    key: "providing_instruction",
    enName: "Providing Instruction",
    arName: "أسلوب إعطاء التوجيهات",
    leftEn: "Reserved & Detailed", rightEn: "Directive & Urgent",
    leftAr: "هادئ ومفصّل", rightAr: "حازم وعاجل",
    descEn: "How you communicate expectations and delegate tasks to others.",
    descAr: "كيف تشرح التوقعات وتفوّض المهام للآخرين في فريق العمل."
  },
  {
    key: "client_interaction",
    enName: "Customer & Team Interaction",
    arName: "التعامل مع العملاء والفريق",
    leftEn: "Supporting & Calm", rightEn: "Engaging & Persuasive",
    leftAr: "داعم وهادئ", rightAr: "تفاعلي ومقنع",
    descEn: "How you naturally serve stakeholders — steady reassurance vs. lively persuasion.",
    descAr: "كيف تخدم العملاء والزملاء بين الدعم المطمئن الهادئ أو الحضور التفاعلي المقنع."
  },
  {
    key: "personal_drive",
    enName: "Personal Drive",
    arName: "مصدر الدافع الشخصي",
    leftEn: "Others-Driven", rightEn: "Self-Driven",
    leftAr: "مدفوع باحتياجات الآخرين", rightAr: "مدفوع بالأهداف الذاتية",
    descEn: "Whether your momentum comes primarily from supporting others' needs or personal targets.",
    descAr: "هل ينبع اندفاعك أساساً من خدمة الفريق والوفاء بتوقعات الآخرين أم من أهدافك الذاتية."
  }
];
