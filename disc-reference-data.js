/**
 * HotGraphic DISC — Comprehensive Bilingual Reference Knowledge Base (Part I, 12 Tendencies & Part III)
 * Gives every user a complete executive 20-30 page manual so they master BOTH their own style
 * AND how to recognize, communicate with, and adapt to all 4 DISC styles (D, I, S, C).
 * 100% original bilingual HotGraphic psychology wording (AR + EN).
 */

/**
 * PART I — Full 16-Row "Deeper Look at the 4 DISC Styles" Comparison Matrix (D | I | S | C)
 */
export const DEEPER_LOOK_MATRIX = [
  {
    arLabel: "يميل إلى التصرف", enLabel: "Tends to Act",
    D: { ar: "حازم ومبادر", en: "Assertive" },
    I: { ar: "مقنع ومتفاعل", en: "Persuasive" },
    S: { ar: "صبور ومتعاون", en: "Patient" },
    C: { ar: "تأملي ومنهجي", en: "Contemplative" }
  },
  {
    arLabel: "عند النزاع أو الهجوم", enLabel: "When in Conflict",
    D: { ar: "يواجه ويطالب بحسم فوري", en: "Demands Action" },
    I: { ar: "يرد باندفاع عاطفي أو هجوم لفظي", en: "Attacks / Reacts Vocally" },
    S: { ar: "يمتثل ويسعى لتهدئة الوضع", en: "Complies / Accommodates" },
    C: { ar: "يتجنب الصدام وينسحب للتفكير", en: "Avoids / Withdraws" }
  },
  {
    arLabel: "الاحتياج الأساسي", enLabel: "Core Needs",
    D: { ar: "السيطرة والصلاحية", en: "Control & Autonomy" },
    I: { ar: "القبول والتقدير الاجتماعي", en: "Approval & Recognition" },
    S: { ar: "الروتين والبيئة المستقرة", en: "Routine & Stability" },
    C: { ar: "المعايير والبيانات الواضحة", en: "Standards & Proof" }
  },
  {
    arLabel: "الدافع الرئيسي", enLabel: "Primary Drive",
    D: { ar: "الاستقلالية والإنجاز", en: "Independence" },
    I: { ar: "التفاعل والتواصل", en: "Interaction" },
    S: { ar: "الاستقرار والانسجام", en: "Stability" },
    C: { ar: "الصحة والدقة والجودة", en: "Correctness & Quality" }
  },
  {
    arLabel: "المهام المفضلة", enLabel: "Preferred Tasks",
    D: { ar: "تحديات كبرى ومشاريع جديدة", en: "Challenging & High-Impact" },
    I: { ar: "مهام تتعلق بالناس والعرض", en: "People-Related & Creative" },
    S: { ar: "مهام مجدولة وواضحة الخطوات", en: "Scheduled & Predictable" },
    C: { ar: "مهام منظمة وتحليلية دقيقة", en: "Structured & Analytical" }
  },
  {
    arLabel: "يشعر بالراحة مع", enLabel: "Comfortable With",
    D: { ar: "الحسم واتخاذ القرار", en: "Being Decisive" },
    I: { ar: "الود الاجتماعي والأجواء الحيوية", en: "Social Friendliness" },
    S: { ar: "أن يكون جزءاً من فريق متماسك", en: "Being Part of a Team" },
    C: { ar: "النظام والتخطيط والمنطق", en: "Order & Planning" }
  },
  {
    arLabel: "أبرز نقطة قوة", enLabel: "Personal Strength",
    D: { ar: "حلّال مشكلات وقائد للتغيير", en: "Problem Solver" },
    I: { ar: "مشجّع ومُلهم ومقنع", en: "Encourager" },
    S: { ar: "داعم مخلص ومستمع بارع", en: "Supporter" },
    C: { ar: "منظّم دقيق وحارس للجودة", en: "Organizer" }
  },
  {
    arLabel: "عند المبالغة في القوة", enLabel: "Strength Overextended",
    D: { ar: "الانشغال بالهدف على حساب الناس", en: "Goals over people" },
    I: { ar: "التحدث بحماس دون تفكير كافٍ", en: "Speaking without thinking" },
    S: { ar: "التسويف في معالجة التغيير", en: "Delaying needed change" },
    C: { ar: "تحليل كل تفصيل بإفراط", en: "Over-analyzing everything" }
  },
  {
    arLabel: "القيود الشخصية المحتملة", enLabel: "Personal Limitation",
    D: { ar: "مباشر وحدّي أكثر من اللازم", en: "Too direct and intense" },
    I: { ar: "غير منظم أو مشتت التفاصيل", en: "Too disorganized" },
    S: { ar: "متردد وغير مباشر عند الحسم", en: "Too indecisive and indirect" },
    C: { ar: "شديد التفصيل وقليل العفوية", en: "Too detailed and impersonal" }
  },
  {
    arLabel: "الرغبات الشخصية", enLabel: "Personal Wants",
    D: { ar: "السيطرة والتنوع والنتائج", en: "Control & Variety" },
    I: { ar: "التقدير ومرونة الهيكل", en: "Approval & Less Structure" },
    S: { ar: "الروتين والهدوء والانسجام", en: "Routine & Harmony" },
    C: { ar: "المعايير والمنطق والوضوح", en: "Standards & Logic" }
  },
  {
    arLabel: "الخوف الأساسي", enLabel: "Personal Fear",
    D: { ar: "الخسارة أو فقدان السيطرة", en: "Losing / Being Taken Advantage Of" },
    I: { ar: "الرفض أو التجاهل الاجتماعي", en: "Rejection" },
    S: { ar: "التغيير المفاجئ أو فقدان الأمان", en: "Sudden Change" },
    C: { ar: "الوقوع في الخطأ أو النقد غير الموضوعي", en: "Being Wrong" }
  },
  {
    arLabel: "النقاط العمياء", enLabel: "Blind Spots",
    D: { ar: "صعوبة تقبّل المساءلة أو التباطؤ", en: "Being held accountable" },
    I: { ar: "متابعة الالتزامات والتفاصيل حتى النهاية", en: "Follow-through on commitments" },
    S: { ar: "إدراك ضرورة التغيير في وقته", en: "Embracing need for change" },
    C: { ar: "اتخاذ قرار عملي دون تحليل مفرط", en: "Deciding without over-analyzing" }
  },
  {
    arLabel: "يحتاج للعمل على", enLabel: "Needs to Work On",
    D: { ar: "التعاطف والصبر والإنصات", en: "Empathy & Patience" },
    I: { ar: "ضبط الاندفاع والمتابعة المنظمة", en: "Focus & Follow-Through" },
    S: { ar: "الحزم وقول (لا) عند الضغط", en: "Being assertive under pressure" },
    C: { ar: "تقليل القلق بشأن التفاصيل الثانوية", en: "Worrying less about minor flaws" }
  },
  {
    arLabel: "مقياس النضج المهني", enLabel: "Measuring Maturity",
    D: { ar: "القدرة على التفويض والتخلي عن السيطرة", en: "Giving up control wisely" },
    I: { ar: "التعامل مع الرفض بموضوعية", en: "Handling rejection objectively" },
    S: { ar: "الدفاع عن رأيه بهدوء عند المواجهة", en: "Standing up for self calmly" },
    C: { ar: "عدم اتخاذ النقد المهني بشكل دفاعي", en: "Not being defensive when criticized" }
  },
  {
    arLabel: "تحت الضغط الشديد قد يصبح", enLabel: "Under Stress May Become",
    D: { ar: "متسلطاً أو حاد الانتقاد", en: "Autocratic / Critical" },
    I: { ar: "ساخراً أو سطحياً في الرد", en: "Sarcastic / Superficial" },
    S: { ar: "خاضعاً أو شديد التردد", en: "Submissive / Indecisive" },
    C: { ar: "منسحباً أو عنيداً متمسكاً برأيه", en: "Withdrawn / Headstrong" }
  },
  {
    arLabel: "يقيس قيمته بـ", enLabel: "Measures Worth By",
    D: { ar: "الأثر والنتائج وسجل الإنجازات", en: "Impact, Results & Track Record" },
    I: { ar: "الاعتراف والتقدير والمديح الصادق", en: "Acknowledgments & Compliments" },
    S: { ar: "التوافق والمساهمة في استقرار الفريق", en: "Compatibility & Contributions" },
    C: { ar: "الدقة والصحة وجودة المخرجات", en: "Precision, Accuracy & Quality" }
  }
];

/**
 * PART I — Communicating With Each of the 4 DISC Styles (Characteristic -> So You Should...)
 */
export const COMMUNICATING_WITH_STYLES = {
  D: {
    arTitle: "التواصل مع النمط الحازم القيادي (D)",
    enTitle: "Communicating with the Dominant Style (D)",
    rows: [
      { cAr: "مهتم بالصدارة وتحقيق الفوز", aAr: "أره كيف ينجح والفرص الجديدة التي سيكسبها", cEn: "Driven to win and lead", aEn: "Show them how to win and unlock new opportunities" },
      { cAr: "يفكر بمنطقية وعملية", aAr: "اعرض له المنطق العملي باختصار ووضوح", cEn: "Thinks logically", aEn: "Present clear, practical reasoning" },
      { cAr: "يريد الحقائق وأبرز النقاط فقط", aAr: "قدّم له بيانات موجزة ومباشرة دون حشو", cEn: "Wants facts and highlights", aEn: "Provide concise executive data" },
      { cAr: "يسعى بقوة لتحقيق النتائج", aAr: "اتفق على الهدف والحدود، ثم ادعمه أو افسح له المجال", cEn: "Strives for results", aEn: "Agree on goals & boundaries, then support or step back" },
      { cAr: "يحب حرية الاختيار", aAr: "قدّم له خيارات واضحة ودعه يقرر ضمن الإطار", cEn: "Likes personal choices", aEn: "Offer 2–3 clear options within agreed limits" },
      { cAr: "يميل للتغيير والتجديد", aAr: "نوّع الروتين وتجنب المهام المكررة المملة", cEn: "Likes variety and change", aEn: "Vary routine and introduce fresh challenges" },
      { cAr: "يريد ملاحظة إنجازاته", aAr: "امتدح نتائجه وما أنجزه بأرقام واضحة", cEn: "Wants accomplishments noticed", aEn: "Compliment concrete achievements" },
      { cAr: "يميل للمواجهة عند الخلاف", aAr: "ناقش نقطة الخلاف بحقائق صلبة ولا تجادل على أساس شخصي", cEn: "Faces conflict directly", aEn: "Debate points with solid facts, never personally" }
    ]
  },
  I: {
    arTitle: "التواصل مع النمط المؤثر الاجتماعي (I)",
    enTitle: "Communicating with the Influencing Style (I)",
    rows: [
      { cAr: "يهتم بالقبول والانطباع الإيجابي", aAr: "أظهر له تقديرك وإعجابك الصادق بحضوره", cEn: "Values approval & image", aEn: "Show genuine warmth and appreciation" },
      { cAr: "يبحث عن الأجواء الحماسية", aAr: "تحدث بتفاؤل وحيوية ووفّر جواً مبهجاً", cEn: "Seeks upbeat energy", aEn: "Maintain an optimistic, lively setting" },
      { cAr: "يفكر بعاطفة وحماس", aAr: "ادعم مشاعره وتفاعل مع قصصه وأفكاره", cEn: "Thinks with emotion", aEn: "Acknowledge and support their feelings" },
      { cAr: "يفضّل الصورة الكبيرة", aAr: "تجنب إغراقه في التفاصيل الجافة وركّز على الرؤية", cEn: "Prefers the big picture", aEn: "Avoid heavy minutiae; highlight the vision" },
      { cAr: "يحتاج للتواصل والمشاركة", aAr: "شاركه الحوار والعصف الذهني بدلاً من الإملاء", cEn: "Needs people contact", aEn: "Collaborate and interact actively together" },
      { cAr: "قد يحتاج مساعدة في التنظيم", aAr: "دوّنا خطوات التنفيذ والمواعيد معاً بوضوح", cEn: "May need help organizing", aEn: "Map out action steps together in writing" },
      { cAr: "يريد تقديراً شخصياً واضحاً", aAr: "اذكر إنجازاته وتقدمه بمديح صادق ومتكرر", cEn: "Wants personal recognition", aEn: "Recognize their wins and progress openly" }
    ]
  },
  S: {
    arTitle: "التواصل مع النمط الثابت الداعم (S)",
    enTitle: "Communicating with the Steady Style (S)",
    rows: [
      { cAr: "يهتم بالاستقرار والأمان", aAr: "وضّح كيف تقلل فكرتك من المخاطر وتحمي الاستقرار", cEn: "Concerned with stability", aEn: "Show how your plan minimizes risk" },
      { cAr: "يحتاج تسلسلاً واضحاً خطوة بخطوة", aAr: "قدّم خطة مرقمة (1-2-3) وامشِ معه فيها بهدوء", cEn: "Needs step-by-step sequence", aEn: "Provide clear 1-2-3 steps and walk them through" },
      { cAr: "يتجنب المفاجآت والتغيير الحاد", aAr: "امنحه وقتاً كافياً وتأكيدات شخصية مطمئنة", cEn: "Avoids sudden disruptions", aEn: "Give advance notice and sincere assurances" },
      { cAr: "يكره الصراع والعدوانية", aAr: "تواصل بهدوء وركّز على المصلحة المشتركة والدعم", cEn: "Dislikes conflict", aEn: "Stay non-aggressive and emphasize common goals" },
      { cAr: "يحب العمل الجماعي والود", aAr: "أظهر اهتمامك الشخصي ووفّر له فريقاً متعاوناً", cEn: "Enjoys loyal teamwork", aEn: "Show genuine care and foster team harmony" },
      { cAr: "يريد تقديراً صادقاً لجهده المستمر", aAr: "أثنِ على صبره ومتابعته وإخلاصه بشكل خاص وصادق", cEn: "Values sincere appreciation", aEn: "Privately acknowledge their steady follow-through" }
    ]
  },
  C: {
    arTitle: "التواصل مع النمط الدقيق التحليلي (C)",
    enTitle: "Communicating with the Conscientious Style (C)",
    rows: [
      { cAr: "ينفر من الأسلوب الهجومي المباشر", aAr: "اقترب منه بلباقة وموضوعية دون ضغط أو تهديد", cEn: "Dislikes aggressive pushing", aEn: "Approach tactfully, calmly, and respectfully" },
      { cAr: "يبحث عن البيانات والمنطق", aAr: "قدّم له الحقائق والمقارنات مكتوبة ومنظمة", cEn: "Seeks logic and proof", aEn: "Provide organized data and rationale in writing" },
      { cAr: "يحتاج لفهم (لماذا) و(كيف)", aAr: "اشرح له المنهجية والأساس المنطقي بالتفصيل", cEn: "Needs to know why and how", aEn: "Explain the process, criteria, and reasoning" },
      { cAr: "يستخدم الحذر والتدقيق قبل القرار", aAr: "امنحه وقتاً للتحقق والاستفسار ولا تستعجله", cEn: "Uses caution before deciding", aEn: "Allow time to review, verify, and ask questions" },
      { cAr: "يهتم بمراقبة الجودة والإتقان", aAr: "أشركه في تقييم المعايير وقدّر دقة عمله", cEn: "Gravitates toward quality", aEn: "Involve them in quality review and praise accuracy" },
      { cAr: "يتجنب الصدام الشخصي", aAr: "اطلب التوضيح والمساعدة بلباقة وبأسلوب موضوعي", cEn: "Avoids personal friction", aEn: "Ask tactfully for clarification and keep critique on process" }
    ]
  }
};

/**
 * PART III — Modifying Directness, Openness, Pace & Priority (4-Column Adaptation Guide)
 */
export const ADAPT_MODIFY_GUIDES = {
  directness: {
    arTitle: "تعديل أسلوب المباشرة والهدوء (Direct vs. Indirect)",
    enTitle: "Modifying Directness vs. Indirectness",
    cols: {
      D: { arHead: "مع D: كن مباشراً", enHead: "With D: Be DIRECT", ar: ["استخدم نبرة واثقة وحازمة", "اطرح نقاطك مباشرة دون التفاف", "واجه الخلاف بوضوح وحقائق", "أعطهم انتباهاً كاملاً دون تشتيت"], en: ["Use a confident, firm voice", "Use direct statements instead of roundabout hints", "Face disagreements openly with facts", "Give undivided attention"] },
      I: { arHead: "مع I: كن مباشراً وودوداً", enHead: "With I: Be DIRECT & WARM", ar: ["تحرّك بوتيرة حيوية وإيجابية", "بادر بفتح الحديث بحماس ودافئ", "قدّم توصيات ملهمة ومبسطة", "ناقش الاختلاف بلطف دون صدام شخصي"], en: ["Move at an upbeat, warm pace", "Initiate conversations energetically", "Offer encouraging recommendations", "Resolve issues warmly without personal clashes"] },
      S: { arHead: "مع S: كن هادئاً وغير مباشر", enHead: "With S: Be INDIRECT", ar: ["اتخذ القرارات بوتيرة متأنية وهادئة", "تجنب الجدل الحاد والمفاجآت", "شاركهم في صناعة القرار بالتدريج", "تجاوب بلطف وحساسية لمشاعرهم"], en: ["Take decisions at a calm, unhurried pace", "Avoid heated arguments or abrupt shifts", "Share decision-making collaboratively", "Respond with warmth and sensitivity"] },
      C: { arHead: "مع C: كن متأنياً وموضوعياً", enHead: "With C: Be INDIRECT & LOGICAL", ar: ["لا تقاطعهم أثناء عرض تحليلهم", "استمع لآرائهم وقدّر منطقهم", "تجنب النقد الشخصي أو الضغط الاستعجالي", "اطرح أسئلة منطقية تستكشف التفاصيل"], en: ["Do not interrupt their reasoning", "Seek and respect their analytical input", "Refrain from pushiness or personal criticism", "Ask thoughtful logic-based questions"] }
    }
  },
  openness: {
    arTitle: "تعديل الانفتاح والتحفظ (Guarded vs. Open)",
    enTitle: "Modifying Guardedness vs. Openness",
    cols: {
      D: { arHead: "مع D: ركّز على المهمة", enHead: "With D: Stay GUARDED / TASK", ar: ["ادخل مباشرة في صلب المهمة والهدف", "التزم بجدول الأعمال ولا تضيع الوقت", "استخدم لغة مهنية وعملية", "استمع لمقترحاتهم بجدية"], en: ["Get straight to the task and bottom line", "Stick to the agenda; respect their time", "Use crisp, businesslike language", "Listen seriously to their ideas"] },
      I: { arHead: "مع I: كن منفتحاً ومعبّراً", enHead: "With I: Be OPEN", ar: ["شارك المشاعر الإيجابية والتفاؤل", "تفاعل مع قصصهم وحماسهم", "قدّم مجاملات شخصية صادقة", "لا بأس ببعض الحديث الودي قبل العمل"], en: ["Share positive energy and warmth", "Respond genuinely to their stories", "Offer sincere personal compliments", "Allow friendly conversation alongside the agenda"] },
      S: { arHead: "مع S: ابنِ علاقة دافئة", enHead: "With S: Be OPEN & SINCERE", ar: ["خصص وقتاً لبناء الثقة والود أولاً", "استخدم لغة لطيفة وغير رسمية بشكل مريح", "أظهر اهتماماً حقيقياً بظروفهم", "قدّر جهودهم برسائل شكر خاصة"], en: ["Invest time in building sincere rapport", "Use friendly, approachable language", "Show authentic care for their well-being", "Give private, heartfelt acknowledgments"] },
      C: { arHead: "مع C: حافظ على الموضوعية", enHead: "With C: Stay GUARDED & FACTUAL", ar: ["حافظ على طرح منطقي ومبني على الحقائق", "قدّر دقة تفكيرهم ومنهجيتهم", "خفّف من المبالغة العاطفية والانفعال", "تواصل برسمية مهذبة وموثقة"], en: ["Keep communication factual and logical", "Acknowledge their structured thinking", "Tone down hype or overly emotional gestures", "Respond formally, politely, and in writing"] }
    }
  },
  pacePriority: {
    arTitle: "تعديل الوتيرة والأولوية (Pace & Priority)",
    enTitle: "Modifying Pace & Priority",
    cols: {
      D: { arHead: "مع D: سريع + مهام", enHead: "With D: FAST + TASK", ar: ["كن جاهزاً ومنظماً قبل الاجتماع", "تحدث بسرعة واختصار نحو النتيجة", "اعرض خيارات ودعهم يحددون الهدف", "اكتفِ بمتابعة تنفيذية عالية المستوى"], en: ["Arrive prepared and brief", "Speak crisply and move fast toward results", "Offer options and let them set goals", "Keep follow-up high-level and outcome-focused"] },
      I: { arHead: "مع I: سريع + علاقات", enHead: "With I: FAST + PEOPLE", ar: ["لا تقفز للمهام الجافة قبل الترحيب الودي", "تحمس معهم وحافظ على إيقاع حيوي", "لخّص التفاصيل بوضوح في نقاط قصيرة", "امنحهم مساحة للحديث والتألق"], en: ["Warm up socially before jumping into dry tasks", "Match their lively, positive pace", "Summarize key points simply", "Give them room to share and shine"] },
      S: { arHead: "مع S: هادئ + علاقات", enHead: "With S: SLOWER + PEOPLE", ar: ["ابنِ الثقة تدريجياً دون استعجال", "أعطهم وقتاً كافياً لمتابعة الخطوات", "وضّح كيف يدعم العمل استقرار الفريق", "ساعدهم في ترتيب الأولويات بلطف"], en: ["Build trust steadily without rushing", "Provide clear time for methodical follow-through", "Show how work supports team harmony", "Help prioritize gently without personal critique"] },
      C: { arHead: "مع C: هادئ + مهام", enHead: "With C: SLOWER + TASK", ar: ["استعد للإجابة عن الأسئلة التفصيلية", "حيّهم بلطف وانتقل سريعاً للموضوع المنطقي", "اعرض الإيجابيات والسلبيات والقصة الكاملة", "امنحهم وقتاً للتحقق ووضع مواعيد واقعية"], en: ["Prepare thorough answers to detailed questions", "Greet cordially, then focus cleanly on the task", "Present both pros and cons transparently", "Give time for analysis and realistic deadlines"] }
    }
  }
};

/**
 * PART III — Create a DISC Power Team Reference
 */
export const POWER_TEAM_TABLE = {
  D: {
    arStrengths: ["الإشراف والقيادة", "الريادة والمبادرة", "حسم العقبات الصعبة"],
    enStrengths: ["Supervising & Leading", "Pioneering new ground", "Clearing tough roadblocks"],
    arBehaviors: ["كفاءة وسرعة", "نشاط وحسم", "توجيه واضح للنتائج"],
    enBehaviors: ["Efficient & decisive", "High urgency", "Directive toward outcomes"]
  },
  I: {
    arStrengths: ["الإقناع والتأثير", "التحفيز ورفع الروح", "بناء شبكة العلاقات"],
    enStrengths: ["Persuading & influencing", "Motivating teams", "Building vibrant networks"],
    arBehaviors: ["تفاعل وحيوية", "انفتاح وإلهام", "حضور شخصي جذاب"],
    enBehaviors: ["Interactive & lively", "Energetic & optimistic", "Warm personal presence"]
  },
  S: {
    arStrengths: ["الإنصات والاحتواء", "روح الفريق الواحد", "المتابعة الصبورة حتى الإتمام"],
    enStrengths: ["Deep listening", "Cohesive teamwork", "Reliable follow-through"],
    arBehaviors: ["ودّ وهدوء", "إخلاص وثبات", "أداء هادف ومستقر"],
    enBehaviors: ["Friendly & steady", "Sincere & dependable", "Purposeful consistency"]
  },
  C: {
    arStrengths: ["التخطيط الاستراتيجي", "بناء الأنظمة والإجراءات", "ضبط الجودة والتدقيق"],
    enStrengths: ["Strategic planning", "Systemizing workflows", "Quality assurance"],
    arBehaviors: ["منهجية ورسمية", "وظيفية وعملية", "دقة وهيكلة واضحة"],
    enBehaviors: ["Formal & objective", "Functional & thorough", "Structured precision"]
  }
};

/**
 * Deterministic rich narrative generator for each of the 12 Behavioral Tendencies (Natural & Adapted),
 * mirroring pages 21–24 of an executive 40-page DISC report so EVERY single one of the 12 graphs
 * has specific, practical Natural + Adapted coaching prose!
 */
export function buildTendencyNarrative(t, lang = "ar") {
  const ar = lang !== "en";

  function proseFor(sideObj, isNatural) {
    const band = sideObj.band;
    const side = sideObj.side;
    const freqAr = band === "HI" ? "بشكل واضح ومستمر في معظم المواقف" : band === "HM" ? "بصورة متكررة في كثير من المواقف" : band === "MOD" ? "بشكل متوازن يعتمد على طبيعة الموقف" : "بدرجة خفيفة أو انتقائية حسب الظرف";
    const freqEn = band === "HI" ? "clearly and consistently in most situations" : band === "HM" ? "frequently across many situations" : band === "MOD" ? "in a balanced, situational way" : "selectively depending on context";

    if (side === "situational") {
      return ar
        ? `تتسم بمرونة متوازنة ${freqAr} بين "${t.leftAr}" و"${t.rightAr}". يمكنك التحرك بسلاسة نحو أي طرف وفقاً لمتطلبات المشروع أو الفريق، مما يمنحك ميزة تكيّف عالية عند وضوح الأولوية.`
        : `You show balanced flexibility ${freqEn} between "${t.leftEn}" and "${t.rightEn}". Depending on what the situation demands, you can lean either way comfortably without feeling locked into one extreme.`;
    }
    const chosen = side === "right" ? (ar ? t.rightAr : t.rightEn) : (ar ? t.leftAr : t.leftEn);
    const other = side === "right" ? (ar ? t.leftAr : t.leftEn) : (ar ? t.rightAr : t.rightEn);

    if (ar) {
      return isNatural
        ? `يميل أسلوبك الفطري ${freqAr} نحو "${chosen}". هذا التوجه يمنحك بصمة واضحة وموثوقة في التعامل مع "${t.arName}"، مع تذكّر أن الاستعانة بقدر مدروس من "${other}" في بعض الظروف يرفع من فعالية نتائجك.`
        : `في بيئة عملك الحالية (المتكيّف)، يظهر توجهك ${freqAr} نحو "${chosen}". يعكس هذا كيف تضبط سلوكك لتلبية توقعات المحيطين بك، ويستحسن الموازنة بين هذا التوجه وبين "${other}" لتفادي الإجهاد.`;
    }
    return isNatural
      ? `Naturally, you lean ${freqEn} toward "${chosen}". This instinct shapes how you instinctively handle ${t.enName.toLowerCase()}; remember that intentionally borrowing from "${other}" at key moments can sharpen your effectiveness even further.`
      : `In your Adapted focus, you operate ${freqEn} toward "${chosen}". This reflects how you adjust to meet current role expectations — balancing it occasionally with "${other}" keeps performance sustainable.`;
  }

  const sameDirection = t.natural.side === t.adapted.side && t.natural.band === t.adapted.band;
  return {
    naturalText: proseFor(t.natural, true),
    adaptedText: sameDirection
      ? (ar ? "متسق تماماً مع نمطك الفطري (لا يوجد ضغط تكيّف في هذا البُعد)." : "Consistent with your Natural style (comfortable alignment with minimal stretch).")
      : proseFor(t.adapted, false)
  };
}
