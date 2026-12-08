/**
 * HotGraphic DISC — 24 Qualified Forced-Choice Behavioral Questions (Arabic + English)
 * 6 Balanced Domains x 4 Cards = 24 Ipsative Tetrads (96 Equally Positive Statements)
 * Zero copyright infringement — 100% original HotGraphic behavioral phrasing.
 */

export const DISC_QUESTIONS = [
  // Domain 1: Pace, Initiative & Starting Tasks (Q1–Q4)
  {
    id: 1,
    domain: "pace",
    arContext: "عند بدء مشروع جديد",
    enContext: "Starting a New Project",
    order: ["D", "I", "S", "C"],
    items: {
      D: { ar: "أحب استلام زمام المبادرة فوراً والانطلاق نحو الهدف دون إبطاء.", en: "I like to take charge right away and move toward the goal without delay." },
      I: { ar: "أتحمس لجمع الفريق ومشاركة الأفكار وبث الحماس منذ اللحظة الأولى.", en: "I get excited gathering the team, sharing ideas, and sparking energy from day one." },
      S: { ar: "أفضّل فهم خطوات العمل بوضوح والاطمئنان إلى انسجام الفريق قبل التنفيذ.", en: "I prefer understanding the steps clearly and ensuring team harmony before executing." },
      C: { ar: "أبدأ بجمع البيانات ومراجعة المعايير والتفاصيل للتأكد من صحة الخطة.", en: "I start by gathering data and checking standards and details to ensure the plan is sound." }
    }
  },
  {
    id: 2,
    domain: "pace",
    arContext: "وتيرة العمل اليومية",
    enContext: "Daily Work Rhythm",
    order: ["S", "C", "D", "I"],
    items: {
      D: { ar: "أنجز المهام بوتيرة سريعة وأركّز على النتائج الملموسة أولاً بأول.", en: "I work at a brisk pace and focus on tangible results above all." },
      I: { ar: "أفضّل يوماً حيوياً ومتنوعاً يتخلله تفاعل مستمر مع أشخاص مختلفين.", en: "I enjoy a lively, varied day filled with ongoing interaction with different people." },
      S: { ar: "أؤدي أفضل ما لديّ بوتيرة ثابتة ومنتظمة تمنحني هدوءاً واستمرارية.", en: "I perform best at a steady, predictable pace that supports calm consistency." },
      C: { ar: "أخصّص وقتاً هادئاً ومنظماً للتركيز العميق وإتقان كل تفصيل بدقة.", en: "I set aside quiet, structured time for deep focus and getting every detail right." }
    }
  },
  {
    id: 3,
    domain: "pace",
    arContext: "عند وجود موعد تسليم ضيق",
    enContext: "Facing an Urgent Deadline",
    order: ["I", "D", "C", "S"],
    items: {
      D: { ar: "أضغط نحو الحسم السريع وأزيل أي عوائق تعطل التسليم في الوقت المحدد.", en: "I push for fast action and clear obstacles so we hit the deadline." },
      I: { ar: "أحفّز من حولي بروح متفائلة وأحافظ على معنويات الفريق مرتفعة.", en: "I motivate everyone with an upbeat attitude and keep team morale high." },
      S: { ar: "أحافظ على هدوئي وأساعد زملائي بهدوء حتى يكتمل العمل دون توتر.", en: "I stay calm and steadily support colleagues so the work gets done without panic." },
      C: { ar: "أرتّب الأولويات بدقة وأراجع المخرجات للتأكد من عدم التضحية بالجودة.", en: "I organize priorities methodically and double-check outputs so quality never slips." }
    }
  },
  {
    id: 4,
    domain: "pace",
    arContext: "التعامل مع المهام الروتينية",
    enContext: "Handling Routine Tasks",
    order: ["C", "S", "I", "D"],
    items: {
      D: { ar: "أبحث بسرعة عن طرق أسرع وأكثر جرأة لاختصار الروتين وتحقيق قفزة في الأداء.", en: "I look for faster, bolder ways to streamline routine work and boost performance." },
      I: { ar: "أضيف لمسة إبداعية أو تفاعلاً جماعياً لجعل المهام اليومية أكثر متعة.", en: "I add creative energy or team interaction to make daily work more engaging." },
      S: { ar: "أقدّر وجود روتين واضح ومستقر يساعدني على الإنجاز بثبات وموثوقية.", en: "I appreciate a clear, stable routine that helps me deliver reliably every day." },
      C: { ar: "ألتزم بالإجراءات المعتمدة وأحرص على توثيق الخطوات بدقة ونظام.", en: "I follow established procedures and keep steps accurately documented and orderly." }
    }
  },

  // Domain 2: Decision-Making & Risk (Q5–Q8)
  {
    id: 5,
    domain: "decisions",
    arContext: "اتخاذ قرار مهم",
    enContext: "Making an Important Decision",
    order: ["I", "C", "D", "S"],
    items: {
      D: { ar: "أتخذ القرار بحزم وسرعة بمجرد وضوح الصورة العامة والنتيجة المطلوبة.", en: "I decide firmly and quickly once the big picture and target outcome are clear." },
      I: { ar: "أستشير الأشخاص الذين أثق بهم وأعتمد على حدسي الإيجابي وتفاعلهم مع الفكرة.", en: "I bounce ideas off people I trust and rely on positive intuition and momentum." },
      S: { ar: "أراعي أثر القرار على استقرار الفريق وأفضّل التوافق الهادئ قبل التنفيذ.", en: "I weigh how the decision affects team stability and prefer calm consensus first." },
      C: { ar: "أوازن بين الإيجابيات والسلبيات بالأرقام والحقائق قبل الالتزام بأي خيار.", en: "I weigh pros and cons using facts and evidence before committing to an option." }
    }
  },
  {
    id: 6,
    domain: "decisions",
    arContext: "الموقف من المخاطرة المدروسة",
    enContext: "Attitude Toward Calculated Risk",
    order: ["S", "D", "I", "C"],
    items: {
      D: { ar: "أرى التحديات والمخاطر المحسوبة فرصاً لتحقيق إنجازات استثنائية.", en: "I view challenges and calculated risks as opportunities for major wins." },
      I: { ar: "أنجذب للأفكار الجديدة والمغامرات الملهمة التي تفتح آفاقاً مختلفة.", en: "I am drawn to fresh ideas and inspiring ventures that open new possibilities." },
      S: { ar: "أفضّل الخيارات الآمنة والمجربة التي تحمي الاستقرار وتقلل المفاجآت.", en: "I prefer proven, safe choices that protect stability and minimize surprises." },
      C: { ar: "أختبر الافتراضات وأقيّم المخاطر بدقة للتأكد من تجنب الأخطاء المكلفة.", en: "I test assumptions and evaluate risks carefully to prevent costly mistakes." }
    }
  },
  {
    id: 7,
    domain: "decisions",
    arContext: "عندما تكون المعلومات غير مكتملة",
    enContext: "When Information Is Incomplete",
    order: ["C", "D", "S", "I"],
    items: {
      D: { ar: "أتقدم بالمعطيات المتاحة وأعدّل المسار أثناء التنفيذ بدلاً من التوقف.", en: "I move forward with available facts and adjust course in motion rather than stalling." },
      I: { ar: "أبدأ حواراً مفتوحاً مع الآخرين لاستكشاف الحلول الممكنة بمرونة وتفاؤل.", en: "I spark an open conversation with others to explore possibilities with optimism." },
      S: { ar: "أتريّث قليلاً وأستمع لآراء أصحاب الخبرة حتى تتضح الخطوة الآمنة.", en: "I pause thoughtfully and listen to experienced voices until the safe step is clear." },
      C: { ar: "أجمع ما ينقصني من حقائق ومصادر موثوقة قبل إصدار حكم نهائي.", en: "I gather the missing facts and reliable sources before making a final judgment." }
    }
  },
  {
    id: 8,
    domain: "decisions",
    arContext: "تقييم مقترح جديد",
    enContext: "Evaluating a New Proposal",
    order: ["D", "S", "C", "I"],
    items: {
      D: { ar: "أسأل مباشرة: ما العائد العملي وكم سيختصر علينا من وقت وجهد؟", en: "I ask straight away: what is the bottom-line payoff and how fast does it deliver?" },
      I: { ar: "أنظر إلى جاذبية الفكرة وكيف ستلهم الناس وتلقى قبولاً واسعاً.", en: "I look at how exciting the idea is and how well it will inspire and win people over." },
      S: { ar: "أتأكد من أنها تناسب قدرات الفريق ولن تسبب إرباكاً مفاجئاً للعمل.", en: "I check whether it fits the team smoothly without causing sudden disruption." },
      C: { ar: "أفحص المنطق الداخلي للفكرة ومدى واقعيتها ومطابقتها للمعايير.", en: "I examine the logic, feasibility, and alignment with quality standards." }
    }
  },

  // Domain 3: Communication & Social Energy (Q9–Q12)
  {
    id: 9,
    domain: "communication",
    arContext: "أسلوب الحديث في الاجتماعات",
    enContext: "Speaking in Meetings",
    order: ["C", "I", "S", "D"],
    items: {
      D: { ar: "أتحدث بصراحة ومباشرة وأدخل في صلب الموضوع دون مقدمات طويلة.", en: "I speak candidly and directly, getting straight to the point." },
      I: { ar: "أتحدث بحيوية وتعبير واضح وأحب إشراك الحضور بروح إيجابية.", en: "I speak with warmth and energy, drawing everyone in with enthusiasm." },
      S: { ar: "أستمع أولاً بإنصات وهدوء ثم أشارك برأي متزن يجمع وجهات النظر.", en: "I listen attentively first, then share a calm perspective that bridges views." },
      C: { ar: "أجهّز نقاطي مسبقاً وأقدّمها بترتيب منطقي مدعوم بالأدلة.", en: "I prepare my points in advance and present them logically with supporting evidence." }
    }
  },
  {
    id: 10,
    domain: "communication",
    arContext: "التعرّف على أشخاص جدد",
    enContext: "Meeting New People",
    order: ["I", "S", "D", "C"],
    items: {
      D: { ar: "أبادر بالتعارف العملي السريع وأركز على القواسم والأهداف المشتركة.", en: "I take a confident, purposeful approach focused on shared goals." },
      I: { ar: "أندمج بسرعة وبعفوية وأستمتع بفتح أحاديث ودية تترك انطباعاً دافئاً.", en: "I connect effortlessly and enjoy lively, friendly conversations that leave a warm impression." },
      S: { ar: "أفضّل التعرّف الهادئ والتدريجي لبناء ثقة صادقة وعلاقات طويلة الأمد.", en: "I prefer getting to know people gradually to build sincere, lasting trust." },
      C: { ar: "أتحلى باللباقة والاحترام الرسمي وأحتاج وقتاً لفهم أسلوب الطرف الآخر.", en: "I stay courteous and polite, taking time to observe and understand the other person." }
    }
  },
  {
    id: 11,
    domain: "communication",
    arContext: "إقناع الآخرين بفكرة",
    enContext: "Persuading Others",
    order: ["S", "C", "I", "D"],
    items: {
      D: { ar: "أعرض النتيجة القوية بوضوح وثقة وأبيّن لماذا هذا هو الخيار الرابح.", en: "I present the strong outcome with conviction and show why it is the winning choice." },
      I: { ar: "أروي قصصاً وأمثلة حية تنقل الحماس وتجعل الطرف الآخر يتحمس للفكرة.", en: "I share vivid stories and examples that build excitement and buy-in." },
      S: { ar: "أطمئن الآخرين بهدوء وأوضح كيف تدعم الفكرة مصلحة الجميع بأمان.", en: "I reassure others calmly and show how the idea safely benefits everyone." },
      C: { ar: "أقدّم شرحاً مكتوباً ومنظماً بالأرقام والمنطق يجيب عن كل تساؤل.", en: "I provide a structured, fact-based explanation that answers every question logically." }
    }
  },
  {
    id: 12,
    domain: "communication",
    arContext: "أسلوب التعبير عن المشاعر",
    enContext: "How You Express Feelings",
    order: ["D", "C", "I", "S"],
    items: {
      D: { ar: "أركّز على الحلول والأفعال أكثر من التوقف الطويل عند المشاعر.", en: "I focus on solutions and action rather than dwelling on emotions." },
      I: { ar: "أعبّر عن حماسي ومشاعري بعفوية ووضوح أمام من حولي.", en: "I express my enthusiasm and feelings openly and naturally." },
      S: { ar: "أُظهر دفئاً وتفهماً هادئاً وأحتفظ بانفعالاتي الخاصة بعيداً عن التوتر.", en: "I show gentle warmth and patience while keeping personal frustrations private." },
      C: { ar: "أفضّل التعبير المتزن والموضوعي وأتحكم في انفعالاتي بعقلانية.", en: "I prefer composed, objective expression and handle emotions rationally." }
    }
  },

  // Domain 4: Problem-Solving & Quality Standards (Q13–Q16)
  {
    id: 13,
    domain: "problem_solving",
    arContext: "حل مشكلة معقدة",
    enContext: "Solving a Complex Problem",
    order: ["C", "S", "D", "I"],
    items: {
      D: { ar: "أواجه المشكلة مباشرة وأختار الحل الأسرع حسماً والأعلى أثراً.", en: "I tackle the problem head-on and pick the highest-impact, fastest fix." },
      I: { ar: "أفتح جلسة عصف ذهني لإخراج حلول مبتكرة وغير تقليدية مع الفريق.", en: "I spark a brainstorming session to uncover creative, fresh angles together." },
      S: { ar: "أستمع لجميع الأطراف وأتابع الحل خطوة بخطوة بصبر حتى تستقر الأمور.", en: "I listen to everyone involved and work through the solution patiently step by step." },
      C: { ar: "أحلّل جذور المشكلة بدقة ومنهجية حتى أصل إلى الحل الأدق والأكثر أماناً.", en: "I analyze root causes systematically until I find the most accurate, airtight solution." }
    }
  },
  {
    id: 14,
    domain: "problem_solving",
    arContext: "معيار النجاح والعمل المتقن",
    enContext: "Defining Great Work",
    order: ["I", "D", "S", "C"],
    items: {
      D: { ar: "تحقيق الأهداف الكبرى وتجاوز التوقعات بنتائج واضحة وملموسة.", en: "Hitting ambitious targets and surpassing expectations with measurable wins." },
      I: { ar: "ترك أثر إيجابي ملموس في الناس ونيل التقدير والإعجاب على التجربة.", en: "Creating a memorable positive impact on people and earning genuine appreciation." },
      S: { ar: "الالتزام بالوعود والعمل بروح الفريق الواحد واستدامة النتائج بهدوء.", en: "Keeping commitments, supporting the team, and sustaining reliable progress." },
      C: { ar: "الإتقان التام، وخلوّ العمل من الأخطاء، ومطابقته لأعلى معايير الجودة.", en: "Thoroughness, error-free precision, and meeting the highest quality standards." }
    }
  },
  {
    id: 15,
    domain: "problem_solving",
    arContext: "تنظيم المعلومات والمهام",
    enContext: "Organizing Information & Tasks",
    order: ["S", "I", "C", "D"],
    items: {
      D: { ar: "أحتفظ فقط بالملخصات التنفيذية التي تساعدني على اتخاذ القرار فوراً.", en: "I keep executive highlights that let me decide and act immediately." },
      I: { ar: "أركّز على الأفكار الكبرى والروابط الملهمة وأستعين بغيري في التفاصيل الدقيقة.", en: "I focus on big ideas and creative links, partnering with others on fine details." },
      S: { ar: "أتبع تسلسلاً واضحاً ومألوفاً يضمن لي متابعة كل التزام دون إغفال.", en: "I follow a clear, familiar sequence that helps me follow through reliably." },
      C: { ar: "أصمّم جداول وتصنيفات دقيقة وموثقة يسهل الرجوع إليها والتحقق منها.", en: "I build structured checklists and well-documented systems that are easy to verify." }
    }
  },
  {
    id: 16,
    domain: "problem_solving",
    arContext: "عند حدوث خطأ في العمل",
    enContext: "When Mistakes Happen",
    order: ["D", "I", "C", "S"],
    items: {
      D: { ar: "أصحّح المسار فوراً وأركّز على إنقاذ النتيجة دون إضاعة وقت.", en: "I fix the course immediately and focus on saving the outcome without wasting time." },
      I: { ar: "أخفّف من حدة التوتر بروح إيجابية وأعيد شحن حماس الفريق للاستمرار.", en: "I ease the tension with positivity and rally the team to bounce back." },
      S: { ar: "أقف بجانب الزملاء بدعم صادق وأساعد بهدوء في معالجة الأثر دون لوم.", en: "I stand loyally by teammates and help resolve the impact calmly without blame." },
      C: { ar: "أراجع سبب الخطأ بدقة وأضع ضوابط وإجراءات تمنع تكراره مستقبلاً.", en: "I investigate why the error occurred and put safeguards in place so it won't recur." }
    }
  },

  // Domain 5: Teamwork, Leadership & Motivation (Q17–Q20)
  {
    id: 17,
    domain: "teamwork",
    arContext: "الدور الطبيعي داخل الفريق",
    enContext: "Natural Role Inside a Team",
    order: ["S", "D", "C", "I"],
    items: {
      D: { ar: "القائد الحاسم الذي يوجّه الدفة ويدفع الفريق نحو الإنجاز.", en: "The decisive driver who sets direction and pushes the team to achieve." },
      I: { ar: "المحفّز والمُلهم الذي يوحّد الطاقات ويصنع أجواءً مفعمة بالحيوية.", en: "The energizer who unites people and creates an inspiring, upbeat atmosphere." },
      S: { ar: "الركيزة الموثوقة التي تسند الفريق وتتابع التنفيذ بإخلاص وصبر.", en: "The dependable anchor who supports teammates and follows through loyally." },
      C: { ar: "المخطط والمنظّم الذي يضمن وضوح المعايير ودقة التنفيذ وجودته.", en: "The planner and organizer who safeguards structure, standards, and quality." }
    }
  },
  {
    id: 18,
    domain: "teamwork",
    arContext: "التعامل مع الخلافات",
    enContext: "Handling Disagreements",
    order: ["C", "I", "D", "S"],
    items: {
      D: { ar: "أواجه نقاط الخلاف مباشرة وبحزم لحسم الأمر والانتقال للعمل.", en: "I address disagreements head-on and firmly so we resolve them and move forward." },
      I: { ar: "أستخدم اللباقة والود وروح الدعابة لتقريب النفوس وتجاوز الخلاف.", en: "I use warmth, diplomacy, and optimism to smooth things over and reconnect." },
      S: { ar: "أبحث عن حل وسطي هادئ يحفظ الود ويمنع تصاعد التوتر بين الجميع.", en: "I seek a calm middle ground that preserves goodwill and avoids escalation." },
      C: { ar: "أرجع إلى الوقائع والقواعد الموضوعية للفصل في الخلاف بعدالة وهدوء.", en: "I rely on objective facts and fair standards to resolve the issue calmly." }
    }
  },
  {
    id: 19,
    domain: "teamwork",
    arContext: "ما الأكثر تحفيزاً لك؟",
    enContext: "What Motivates You Most",
    order: ["I", "C", "S", "D"],
    items: {
      D: { ar: "الاستقلالية، والتحديات الكبيرة، والقدرة على صناعة قرار مؤثر.", en: "Independence, bold challenges, and the authority to make a real impact." },
      I: { ar: "التقدير الاجتماعي، والحرية الإبداعية، والعمل مع أشخاص إيجابيين.", en: "Social recognition, creative freedom, and collaborating with upbeat people." },
      S: { ar: "بيئة عمل آمنة ومتعاونة يقدّر فيها الإخلاص والاستقرار طويل الأمد.", en: "A secure, cooperative environment where loyalty and steady effort are valued." },
      C: { ar: "وضوح المعايير، واحترام الكفاءة والدقة، وتوفّر الوقت لإتقان العمل.", en: "Clear standards, respect for competence and accuracy, and time to do things right." }
    }
  },
  {
    id: 20,
    domain: "teamwork",
    arContext: "مساعدة زميل يواجه صعوبة",
    enContext: "Helping a Colleague Who Is Stuck",
    order: ["D", "S", "I", "C"],
    items: {
      D: { ar: "أعطيه خطوات عملية مختصرة ليحل المشكلة بنفسه بسرعة وكفاءة.", en: "I give concise, actionable direction so they can solve it fast and effectively." },
      I: { ar: "أشجّعه بكلمات إيجابية وأعزز ثقته بنفسه ثم نفكر معاً بحلول مبدعة.", en: "I lift their spirits with encouragement and brainstorm uplifting solutions together." },
      S: { ar: "أخصّص له وقتاً بصبر وأمشي معه خطوة بخطوة حتى يطمئن ويكمل المهمة.", en: "I patiently walk alongside them step by step until they feel confident finishing." },
      C: { ar: "أشرح له المنطق والطريقة الصحيحة بالتفصيل ليتقن الإجراء دون أخطاء.", en: "I explain the exact rationale and method in detail so they master it accurately." }
    }
  },

  // Domain 6: Change, Pressure & Feedback (Q21–Q24)
  {
    id: 21,
    domain: "change_pressure",
    arContext: "الاستجابة للتغيير المفاجئ",
    enContext: "Responding to Sudden Change",
    order: ["C", "D", "I", "S"],
    items: {
      D: { ar: "أتكيّف بسرعة وأبحث فوراً عن كيفية استثمار التغيير لصالح الهدف.", en: "I pivot fast and look for how to turn the change into an advantage." },
      I: { ar: "أستقبل التغيير بمرونة وحماس كفرصة لتجارب جديدة ومثيرة.", en: "I welcome change with flexibility and excitement as a chance for something new." },
      S: { ar: "أحتاج وقتاً واضحاً ومبررات مطمئنة لاستيعاب التغيير والانتقال إليه بسلاسة.", en: "I appreciate clear notice and reassurance so I can transition smoothly." },
      C: { ar: "أقيّم أثر التغيير على النظام الحالي وأتحقق من أن البديل فعلاً أفضل.", en: "I evaluate how the change impacts current systems and verify the new way is truly better." }
    }
  },
  {
    id: 22,
    domain: "change_pressure",
    arContext: "الأداء تحت الضغط العالي",
    enContext: "Working Under Heavy Pressure",
    order: ["S", "C", "I", "D"],
    items: {
      D: { ar: "أزداد تركيزاً وحسماً وأتولى قيادة الموقف حتى تنتهي الأزمة.", en: "I sharpen my focus and take decisive command until the pressure passes." },
      I: { ar: "أعتمد على التواصل مع الآخرين والتفاؤل للحفاظ على الحيوية والمرونة.", en: "I lean on people connection and optimism to stay energized and adaptable." },
      S: { ar: "أحافظ على رباطة جأشي وأواصل التزاماتي بهدوء وثبات دون انفعال.", en: "I keep my composure and steadily fulfill commitments without losing calm." },
      C: { ar: "أنعزل قليلاً للتركيز العميق والتحقق الدقيق حتى لا تقع أخطاء تحت الضغط.", en: "I step back into focused analysis and careful checking so mistakes don't happen." }
    }
  },
  {
    id: 23,
    domain: "change_pressure",
    arContext: "استقبال الملاحظات والتقييم",
    enContext: "Receiving Constructive Feedback",
    order: ["I", "S", "C", "D"],
    items: {
      D: { ar: "أفضّل ملاحظات مباشرة ومختصرة تركز على النتيجة وكيفية تطوير الأداء.", en: "I prefer direct, concise feedback focused on results and raising performance." },
      I: { ar: "أقدّر أسلوباً ودياً وإيجابياً يذكر نقاط القوة قبل اقتراحات التحسين.", en: "I appreciate a warm, encouraging tone that recognizes strengths alongside tips." },
      S: { ar: "أستقبل الملاحظات بسهولة عندما تُقدّم بلطف وخصوصية وتقدير للجهد.", en: "I receive feedback best when shared privately, kindly, and with sincere appreciation." },
      C: { ar: "أرحّب بالملاحظات الموضوعية المدعومة بأمثلة محددة ومنطق واضح.", en: "I welcome objective feedback backed by specific examples and clear logic." }
    }
  },
  {
    id: 24,
    domain: "change_pressure",
    arContext: "نقطة القوة التي يعتمد عليك فيها الآخرون",
    enContext: "Your Core Strength Others Count On",
    order: ["D", "C", "S", "I"],
    items: {
      D: { ar: "قدرتي على الحسم وحل العقبات وتحويل الخطط إلى إنجازات حقيقية.", en: "My ability to make tough calls, clear roadblocks, and turn plans into real results." },
      I: { ar: "قدرتي على الإقناع وبناء العلاقات وإشاعة الحماس والأمل في المكان.", en: "My ability to persuade, build bridges, and bring optimism and energy to any room." },
      S: { ar: "إخلاصي وهدوئي واستعدادي الدائم لدعم الفريق بثبات وموثوقية.", en: "My loyalty, calm reliability, and steady willingness to support the team." },
      C: { ar: "دقتي وتنظيمي وتفكيري التحليلي الذي يضمن جودة النتائج وسلامة القرار.", en: "My precision, organization, and analytical thinking that ensure high-quality decisions." }
    }
  }
];

/**
 * Returns public-safe shuffled question payloads (trait keys obfuscated as option indexes 0..3
 * while keeping deterministic mapping on the server so clients cannot cheat).
 */
export function getPublicQuestions(lang = "ar") {
  const ar = lang !== "en";
  return DISC_QUESTIONS.map((q) => ({
    id: q.id,
    context: ar ? q.arContext : q.enContext,
    options: q.order.map((trait, idx) => ({
      code: `${q.id}_${idx}`,
      text: ar ? q.items[trait].ar : q.items[trait].en
    }))
  }));
}

/**
 * Maps a submitted option code (`"1_2"`) or direct trait letter (`"D"|"I"|"S"|"C"`) back to its trait.
 */
export function resolveAnswerTrait(questionId, rawValue) {
  const val = String(rawValue || "").trim().toUpperCase();
  if (["D", "I", "S", "C"].includes(val)) return val;
  const q = DISC_QUESTIONS.find((x) => x.id === Number(questionId));
  if (!q) return null;
  const m = String(rawValue || "").match(/_(\d)$/);
  if (!m) return null;
  const idx = Number(m[1]);
  return q.order[idx] || null;
}
