// Midwife training content — structured per locale.
// Used by MidwifeSpace to render rich, collapsible reference cards.

import type { Locale } from "./i18n";

export interface TrainingSection {
  title: string;
  items: string[];
}

export interface TrainingTopic {
  /** Topic id used to map to icon/color in MidwifeSpace */
  id: "communication" | "emotional" | "birthPrep" | "pain" | "physiology";
  title: string;
  subtitle: string;
  intro: string;
  /** First bullet list — practical principles */
  principlesTitle: string;
  principles: string[];
  /** Ready-to-use phrases */
  phrasesTitle?: string;
  phrases?: string[];
  /** Card buttons content — expandable subsections */
  sections: TrainingSection[];
}

export interface QuickTools {
  title: string;
  dangerSignsTitle: string;
  dangerSigns: string[];
  dangerSignsFooter: string;
  consultQuestionsTitle: string;
  consultQuestions: string[];
  consultQuestionsFooter: string;
  triageTitle: string;
  triage: { label: string; items: string[] }[];
  triageFooter: string;
  supportiveTitle: string;
  supportive: string[];
}

export interface MidwifeTrainingContent {
  topics: TrainingTopic[];
  quickTools: QuickTools;
}

const EN: MidwifeTrainingContent = {
  topics: [
    {
      id: "communication",
      title: "Communication with pregnant women",
      subtitle: "Active listening, simplifying information, building trust",
      intro:
        "The goal of communication is not just to give information, but to help the pregnant woman feel safe, understood, and respected.",
      principlesTitle: "Key principles",
      principles: [
        "Start by listening before explaining.",
        "Use simple and clear words.",
        "Explain step by step.",
        "Check the woman's understanding.",
        "Respect her fear and anxiety.",
        "Protect her privacy and dignity.",
      ],
      phrasesTitle: "Ready-to-use phrases",
      phrases: [
        "I hear you — take your time.",
        "It's natural to feel anxious sometimes.",
        "I'll explain everything step by step.",
        "If something worries you, tell me without hesitation.",
        "Together we'll see what is normal and what needs follow-up.",
      ],
      sections: [
        {
          title: "Ready-made messages",
          items: [
            "I hear you — take your time.",
            "It's natural to feel anxious sometimes.",
            "This check-up helps us make sure the baby is growing well.",
            "Together we'll see what is normal and what needs follow-up.",
            "If a result needs further attention, we'll guide you calmly to the appropriate step.",
          ],
        },
        {
          title: "Questions before the consultation",
          items: [
            "How are you feeling today?",
            "What worries you most?",
            "Have you noticed any new symptoms?",
            "Do you understand the reason for this test or appointment?",
            "Would you like me to explain again in a simpler way?",
          ],
        },
        {
          title: "Tips for explaining examinations",
          items: [
            "Explain the purpose of the test in simple words.",
            "Make clear why this appointment matters for her health and her baby's health.",
            "Describe what will happen during the examination without dramatizing.",
            "Tell her when additional follow-up would be needed, if necessary.",
          ],
        },
        {
          title: "What to avoid in speech",
          items: [
            "Don't exaggerate.",
            "Avoid: \"This is just normal.\"",
            "Avoid: \"Just be patient and that's it.\"",
            "Avoid: \"This isn't important.\"",
            "Avoid comparing the pregnant woman to others.",
          ],
        },
      ],
    },
    {
      id: "emotional",
      title: "Emotional support techniques",
      subtitle: "Supporting anxiety, fear, and emotions during pregnancy and childbirth",
      intro:
        "Pregnancy may come with anxiety, fear, crying, or a feeling of uncertainty. Good emotional support helps the pregnant woman feel understood and not left alone.",
      principlesTitle: "Signs to watch for",
      principles: [
        "Intense and repeated fear.",
        "Frequent crying.",
        "Visible tension while speaking.",
        "Difficulty sleeping.",
        "Many anxious questions.",
        "Feeling helpless or alone.",
      ],
      phrasesTitle: "Ready-to-use phrases",
      phrases: [
        "You are in a safe place now.",
        "We'll follow this through with you step by step.",
        "You don't have to be strong all the time.",
        "Asking for help is part of taking care of yourself.",
      ],
      sections: [
        {
          title: "Breathing exercises",
          items: [
            "Breathe in slowly through the nose.",
            "Breathe out slowly through the mouth.",
            "Repeat this 4 to 6 times.",
            "Ask the woman to focus only on her breath for a few seconds.",
          ],
        },
        {
          title: "Reassurance messages",
          items: [
            "What you are feeling is understood and heard.",
            "You are not alone.",
            "We'll move forward step by step.",
            "Asking for help does not mean weakness.",
          ],
        },
        {
          title: "When should I refer for support?",
          items: [
            "When intense fear prevents sleep or eating.",
            "Repeated emotional breakdowns.",
            "Complete refusal of follow-up care.",
            "Dark thoughts, domestic violence, or a severe lack of support.",
          ],
        },
        {
          title: "How do I calm the pregnant woman?",
          items: [
            "Begin with a calm and slow voice.",
            "Sit at her eye level if possible.",
            "Give short and clear instructions.",
            "Encourage regular breathing.",
            "Avoid sentences that minimize her feelings.",
          ],
        },
      ],
    },
    {
      id: "birthPrep",
      title: "Guiding birth preparation",
      subtitle: "Explaining labour, readiness, breathing, and what to prepare",
      intro:
        "Preparing for birth helps the pregnant woman understand what may happen, know when to go to the health facility, what to bring with her, and how to deal with anxiety and pain.",
      principlesTitle: "Topics to cover",
      principles: [
        "Signs that labour is near.",
        "The difference between normal pain and the start of labour.",
        "What the woman should bring.",
        "What happens on arrival.",
        "How to explain breathing and positions.",
      ],
      sections: [
        {
          title: "Signs of labour",
          items: [
            "Regular contractions that become stronger and closer together.",
            "Waters breaking.",
            "Unusual bleeding.",
            "Clear and increasing pain.",
          ],
        },
        {
          title: "Birth bag",
          items: [
            "Follow-up file.",
            "Test results.",
            "Identity card.",
            "Clothes for mother and newborn.",
            "Hygiene supplies.",
            "Important contact numbers.",
          ],
        },
        {
          title: "When to go?",
          items: [
            "When contractions are regular and painful.",
            "When amniotic fluid leaks.",
            "If bleeding occurs.",
            "If fetal movements decrease.",
            "Severe headache, blurred vision, or severe pain.",
          ],
        },
        {
          title: "What happens on arrival?",
          items: [
            "The woman is received and her general condition is assessed.",
            "Vital signs and symptoms are checked.",
            "It is determined whether labour has started or if only follow-up is needed.",
            "The woman is told step by step what will happen next.",
          ],
        },
      ],
    },
    {
      id: "pain",
      title: "Managing natural pain",
      subtitle: "Non-medical ways to relieve pain and increase comfort",
      intro:
        "Not every pain requires immediate medical intervention. Sometimes positions, breathing, movement, and a calm environment help reduce tension and improve comfort.",
      principlesTitle: "Comfort levers",
      principles: [
        "Changing position.",
        "Gentle walking.",
        "Regular breathing.",
        "Light massage.",
        "Warmth on the lower back.",
        "Reducing noise.",
        "Having a supportive person present.",
      ],
      sections: [
        {
          title: "Non-medical techniques",
          items: [
            "Change position according to comfort.",
            "Gentle walking if possible.",
            "Regular breathing with each contraction.",
            "Light massage on the lower back.",
            "Use warmth if appropriate.",
            "Dim lighting and reduce noise.",
          ],
        },
        {
          title: "Words during pain",
          items: [
            "Try a more comfortable position.",
            "Focus on breathing with each contraction.",
            "Together we'll find what eases things for you.",
            "You are doing a good job.",
          ],
        },
        {
          title: "When does pain become worrying?",
          items: [
            "If pain is very severe and unusual.",
            "If accompanied by bleeding.",
            "If accompanied by severe dizziness or shortness of breath.",
            "If general condition deteriorates or a clear danger sign appears.",
          ],
        },
      ],
    },
    {
      id: "physiology",
      title: "Respecting physiological processes",
      subtitle: "Supporting natural birth and reducing unnecessary intervention",
      intro:
        "When things are progressing naturally, the body needs safety, movement, and explanation more than it needs excessive intervention.",
      principlesTitle: "Core principles",
      principles: [
        "Respect the body's rhythm.",
        "Encourage movement.",
        "Explain every procedure before performing it.",
        "Respect privacy.",
        "Reduce tension and noise.",
        "Don't rush without a clear reason.",
      ],
      sections: [
        {
          title: "Principles of accompaniment",
          items: [
            "Respect the body's rhythm.",
            "Encourage movement and comfortable positions.",
            "Explain any procedure before doing it.",
            "Respect consent and privacy.",
          ],
        },
        {
          title: "What supports natural birth",
          items: [
            "A calm atmosphere.",
            "Comfortable lighting.",
            "Simple, repeated explanations.",
            "A supportive companion.",
            "The woman feeling respected and heard.",
          ],
        },
        {
          title: "Mistakes to avoid",
          items: [
            "Harsh or unkind words.",
            "Too many orders without explanation.",
            "Ignoring pain or fear.",
            "Unjustified excessive interventions.",
            "Violating privacy.",
          ],
        },
      ],
    },
  ],
  quickTools: {
    title: "Quick practice tools",
    dangerSignsTitle: "Danger signs in pregnancy",
    dangerSigns: [
      "Vaginal bleeding",
      "Fluid leakage",
      "Fever",
      "Severe pain",
      "Severe headache",
      "Blurred vision",
      "Sudden swelling",
      "Reduced or absent fetal movements",
      "Severe, repeated vomiting",
    ],
    dangerSignsFooter:
      "When any of these signs appear, the pregnant woman must be quickly referred for medical assessment or to the appropriate facility.",
    consultQuestionsTitle: "Ready-made questions before the consultation",
    consultQuestions: [
      "Have you had any new symptoms?",
      "Are the baby's movements as usual?",
      "Do you have a headache or blurred vision?",
      "Is there bleeding or fluid leakage?",
      "Are you taking your medication regularly?",
      "Do you have any questions or worries you'd like to raise today?",
    ],
    consultQuestionsFooter:
      "These questions help pick up important signs quickly and organize the consultation.",
    triageTitle: "When to reassure and when to refer?",
    triage: [
      {
        label: "Simple reassurance",
        items: [
          "Mild nausea",
          "Slight tiredness",
          "Constipation",
          "Mild heartburn",
          "Mild back pain",
        ],
      },
      {
        label: "Close follow-up",
        items: [
          "Repeated vomiting",
          "Noticeable swelling",
          "Severe anxiety",
          "Urinary symptoms",
          "Increasing pain",
        ],
      },
      {
        label: "Urgent referral",
        items: [
          "Bleeding",
          "Fluid leakage",
          "Severe headache with blurred vision",
          "Severe pain",
          "Fever",
          "Reduced or absent fetal movements",
        ],
      },
    ],
    triageFooter:
      "This helps distinguish what is reassuring, what needs close follow-up, and what requires urgent referral.",
    supportiveTitle: "Supportive messages for the pregnant woman",
    supportive: [
      "Every question you have is important.",
      "You have the right to understand what is happening in your body.",
      "If you feel something is not normal, do not hesitate to ask for help.",
      "Regular follow-up helps keep everything on track.",
      "Taking care of yourself is part of taking care of your baby.",
    ],
  },
};

const FR: MidwifeTrainingContent = {
  topics: [
    {
      id: "communication",
      title: "Communication avec les femmes enceintes",
      subtitle: "Écoute active, simplifier l'information, créer la confiance",
      intro:
        "L'objectif de la communication n'est pas seulement de transmettre une information, mais d'aider la femme enceinte à se sentir en sécurité, comprise et respectée.",
      principlesTitle: "Principes clés",
      principles: [
        "Commencer par écouter avant d'expliquer.",
        "Utiliser des mots simples et clairs.",
        "Expliquer étape par étape.",
        "Vérifier la compréhension de la femme.",
        "Respecter sa peur et son anxiété.",
        "Protéger son intimité et sa dignité.",
      ],
      phrasesTitle: "Phrases prêtes à l'emploi",
      phrases: [
        "Je vous écoute — prenez votre temps.",
        "Il est naturel de se sentir anxieuse parfois.",
        "Je vais tout vous expliquer étape par étape.",
        "Si quelque chose vous inquiète, dites-le moi sans hésiter.",
        "Ensemble, nous verrons ce qui est normal et ce qui nécessite un suivi.",
      ],
      sections: [
        {
          title: "Messages prêts à l'emploi",
          items: [
            "Je vous écoute — prenez votre temps.",
            "Il est naturel de se sentir anxieuse parfois.",
            "Cet examen nous aide à vérifier que le bébé grandit bien.",
            "Ensemble, nous verrons ce qui est normal et ce qui nécessite un suivi.",
            "Si un résultat nécessite plus d'attention, nous vous guiderons calmement vers l'étape appropriée.",
          ],
        },
        {
          title: "Questions avant la consultation",
          items: [
            "Comment vous sentez-vous aujourd'hui ?",
            "Qu'est-ce qui vous inquiète le plus ?",
            "Avez-vous remarqué de nouveaux symptômes ?",
            "Comprenez-vous la raison de ce test ou de ce rendez-vous ?",
            "Souhaitez-vous que je réexplique plus simplement ?",
          ],
        },
        {
          title: "Conseils pour expliquer les examens",
          items: [
            "Expliquer le but de l'examen avec des mots simples.",
            "Préciser pourquoi ce rendez-vous est important pour sa santé et celle de son bébé.",
            "Décrire ce qui va se passer pendant l'examen sans dramatiser.",
            "Lui dire quand un suivi supplémentaire serait nécessaire, le cas échéant.",
          ],
        },
        {
          title: "À éviter dans le discours",
          items: [
            "Ne pas exagérer.",
            "Éviter : « C'est juste normal. »",
            "Éviter : « Soyez patiente, c'est tout. »",
            "Éviter : « Ce n'est pas important. »",
            "Éviter de comparer la femme enceinte à d'autres.",
          ],
        },
      ],
    },
    {
      id: "emotional",
      title: "Techniques de soutien émotionnel",
      subtitle: "Accompagner l'anxiété, la peur et les émotions",
      intro:
        "La grossesse peut s'accompagner d'anxiété, de peur, de pleurs ou d'un sentiment d'incertitude. Un bon soutien émotionnel aide la femme à se sentir comprise et non seule.",
      principlesTitle: "Signes à surveiller",
      principles: [
        "Peur intense et répétée.",
        "Pleurs fréquents.",
        "Tension visible en parlant.",
        "Difficultés à dormir.",
        "Beaucoup de questions anxieuses.",
        "Sentiment d'impuissance ou de solitude.",
      ],
      phrasesTitle: "Phrases prêtes à l'emploi",
      phrases: [
        "Vous êtes dans un endroit sûr maintenant.",
        "Nous suivrons cela avec vous étape par étape.",
        "Vous n'avez pas à être forte tout le temps.",
        "Demander de l'aide fait partie du soin de soi.",
      ],
      sections: [
        {
          title: "Exercices de respiration",
          items: [
            "Inspirer lentement par le nez.",
            "Expirer lentement par la bouche.",
            "Répéter 4 à 6 fois.",
            "Demander à la femme de se concentrer uniquement sur sa respiration quelques secondes.",
          ],
        },
        {
          title: "Messages de réassurance",
          items: [
            "Ce que vous ressentez est compris et entendu.",
            "Vous n'êtes pas seule.",
            "Nous avancerons étape par étape.",
            "Demander de l'aide ne signifie pas faiblesse.",
          ],
        },
        {
          title: "Quand orienter vers un soutien spécialisé ?",
          items: [
            "Quand la peur intense empêche le sommeil ou l'alimentation.",
            "Effondrements émotionnels répétés.",
            "Refus complet du suivi.",
            "Pensées sombres, violence domestique ou manque sévère de soutien.",
          ],
        },
        {
          title: "Comment apaiser la femme enceinte ?",
          items: [
            "Commencer avec une voix calme et lente.",
            "S'asseoir à la hauteur de ses yeux si possible.",
            "Donner des consignes courtes et claires.",
            "Encourager une respiration régulière.",
            "Éviter les phrases qui minimisent ses sentiments.",
          ],
        },
      ],
    },
    {
      id: "birthPrep",
      title: "Guidance de préparation à la naissance",
      subtitle: "Travail, préparation, respiration et matériel à prévoir",
      intro:
        "Préparer la naissance aide la femme à comprendre ce qui peut se passer, savoir quand se rendre à la structure de santé, ce qu'il faut apporter, et comment gérer l'anxiété et la douleur.",
      principlesTitle: "Sujets à aborder",
      principles: [
        "Signes que le travail approche.",
        "Différence entre douleur normale et début du travail.",
        "Ce que la femme doit apporter.",
        "Ce qui se passe à l'arrivée.",
        "Comment expliquer la respiration et les positions.",
      ],
      sections: [
        {
          title: "Signes du travail",
          items: [
            "Contractions régulières, plus fortes et rapprochées.",
            "Rupture de la poche des eaux.",
            "Saignements inhabituels.",
            "Douleur claire et croissante.",
          ],
        },
        {
          title: "Sac de naissance",
          items: [
            "Dossier de suivi.",
            "Résultats des examens.",
            "Pièce d'identité.",
            "Vêtements pour la mère et le nouveau-né.",
            "Produits d'hygiène.",
            "Numéros de contact importants.",
          ],
        },
        {
          title: "Quand y aller ?",
          items: [
            "Quand les contractions sont régulières et douloureuses.",
            "Quand le liquide amniotique s'écoule.",
            "En cas de saignement.",
            "Si les mouvements fœtaux diminuent.",
            "Maux de tête sévères, vision floue ou douleur intense.",
          ],
        },
        {
          title: "Que se passe-t-il à l'arrivée ?",
          items: [
            "La femme est accueillie et son état général est évalué.",
            "Les signes vitaux et les symptômes sont vérifiés.",
            "On détermine si le travail a commencé ou si un simple suivi suffit.",
            "On lui explique étape par étape ce qui va suivre.",
          ],
        },
      ],
    },
    {
      id: "pain",
      title: "Gestion naturelle de la douleur",
      subtitle: "Moyens non médicamenteux pour soulager et apporter du confort",
      intro:
        "Toute douleur ne nécessite pas d'intervention médicale immédiate. Parfois les positions, la respiration, le mouvement et un environnement calme aident à réduire la tension et à améliorer le confort.",
      principlesTitle: "Leviers de confort",
      principles: [
        "Changer de position.",
        "Marche douce.",
        "Respiration régulière.",
        "Massage léger.",
        "Chaleur sur le bas du dos.",
        "Réduire le bruit.",
        "Présence d'une personne soutenante.",
      ],
      sections: [
        {
          title: "Techniques non médicamenteuses",
          items: [
            "Changer de position selon le confort.",
            "Marche douce si possible.",
            "Respiration régulière à chaque contraction.",
            "Massage léger sur le bas du dos.",
            "Utiliser la chaleur si approprié.",
            "Lumière tamisée et bruit réduit.",
          ],
        },
        {
          title: "Mots pendant la douleur",
          items: [
            "Essayez une position plus confortable.",
            "Concentrez-vous sur la respiration à chaque contraction.",
            "Ensemble, nous trouverons ce qui vous soulage.",
            "Vous faites du bon travail.",
          ],
        },
        {
          title: "Quand la douleur devient inquiétante ?",
          items: [
            "Si la douleur est très intense et inhabituelle.",
            "Si elle s'accompagne de saignements.",
            "Si elle s'accompagne de vertiges sévères ou d'essoufflement.",
            "Si l'état général se détériore ou qu'un signe de danger clair apparaît.",
          ],
        },
      ],
    },
    {
      id: "physiology",
      title: "Respect des processus physiologiques",
      subtitle: "Soutenir la naissance naturelle et limiter les interventions inutiles",
      intro:
        "Quand les choses progressent naturellement, le corps a besoin de sécurité, de mouvement et d'explication plus que d'interventions excessives.",
      principlesTitle: "Principes fondamentaux",
      principles: [
        "Respecter le rythme du corps.",
        "Encourager le mouvement.",
        "Expliquer chaque geste avant de le faire.",
        "Respecter l'intimité.",
        "Réduire la tension et le bruit.",
        "Ne pas précipiter sans raison claire.",
      ],
      sections: [
        {
          title: "Principes d'accompagnement",
          items: [
            "Respecter le rythme du corps.",
            "Encourager le mouvement et les positions confortables.",
            "Expliquer tout geste avant de l'effectuer.",
            "Respecter le consentement et l'intimité.",
          ],
        },
        {
          title: "Ce qui soutient une naissance naturelle",
          items: [
            "Une atmosphère calme.",
            "Un éclairage confortable.",
            "Des explications simples et répétées.",
            "Un accompagnant soutenant.",
            "La femme se sent respectée et écoutée.",
          ],
        },
        {
          title: "Erreurs à éviter",
          items: [
            "Mots durs ou peu aimables.",
            "Trop d'ordres sans explication.",
            "Ignorer la douleur ou la peur.",
            "Interventions excessives non justifiées.",
            "Violation de l'intimité.",
          ],
        },
      ],
    },
  ],
  quickTools: {
    title: "Outils pratiques rapides",
    dangerSignsTitle: "Signes de danger pendant la grossesse",
    dangerSigns: [
      "Saignement vaginal",
      "Écoulement de liquide",
      "Fièvre",
      "Douleur sévère",
      "Maux de tête sévères",
      "Vision floue",
      "Œdème soudain",
      "Mouvements fœtaux réduits ou absents",
      "Vomissements sévères et répétés",
    ],
    dangerSignsFooter:
      "Lorsqu'un de ces signes apparaît, la femme enceinte doit être rapidement orientée pour évaluation médicale.",
    consultQuestionsTitle: "Questions prêtes avant la consultation",
    consultQuestions: [
      "Avez-vous eu de nouveaux symptômes ?",
      "Les mouvements du bébé sont-ils habituels ?",
      "Avez-vous mal à la tête ou la vision floue ?",
      "Y a-t-il des saignements ou un écoulement ?",
      "Prenez-vous vos médicaments régulièrement ?",
      "Avez-vous des questions ou des inquiétudes à aborder aujourd'hui ?",
    ],
    consultQuestionsFooter:
      "Ces questions aident à repérer rapidement les signes importants et à organiser la consultation.",
    triageTitle: "Quand rassurer et quand orienter ?",
    triage: [
      {
        label: "Réassurance simple",
        items: [
          "Nausées légères",
          "Légère fatigue",
          "Constipation",
          "Brûlures d'estomac légères",
          "Douleur lombaire légère",
        ],
      },
      {
        label: "Suivi rapproché",
        items: [
          "Vomissements répétés",
          "Œdème notable",
          "Anxiété sévère",
          "Symptômes urinaires",
          "Douleur croissante",
        ],
      },
      {
        label: "Orientation urgente",
        items: [
          "Saignement",
          "Écoulement de liquide",
          "Maux de tête sévères avec vision floue",
          "Douleur sévère",
          "Fièvre",
          "Mouvements fœtaux réduits ou absents",
        ],
      },
    ],
    triageFooter:
      "Cela aide à distinguer ce qui rassure, ce qui nécessite un suivi rapproché et ce qui exige une orientation urgente.",
    supportiveTitle: "Messages de soutien pour la femme enceinte",
    supportive: [
      "Chaque question que vous avez est importante.",
      "Vous avez le droit de comprendre ce qui se passe dans votre corps.",
      "Si vous sentez que quelque chose n'est pas normal, n'hésitez pas à demander de l'aide.",
      "Un suivi régulier aide à garder tout sur la bonne voie.",
      "Prendre soin de vous fait partie du soin de votre bébé.",
    ],
  },
};

const AR: MidwifeTrainingContent = {
  topics: [
    {
      id: "communication",
      title: "التواصل مع الحوامل",
      subtitle: "الاستماع الفعال، تبسيط المعلومة وبناء الثقة",
      intro:
        "هدف التواصل ليس فقط إعطاء المعلومة، بل مساعدة المرأة الحامل على الشعور بالأمان والفهم والاحترام.",
      principlesTitle: "مبادئ أساسية",
      principles: [
        "ابدئي بالاستماع قبل الشرح.",
        "استعملي كلمات بسيطة وواضحة.",
        "اشرحي خطوة بخطوة.",
        "تحقّقي من فهم المرأة.",
        "احترمي خوفها وقلقها.",
        "احمي خصوصيتها وكرامتها.",
      ],
      phrasesTitle: "عبارات جاهزة للاستعمال",
      phrases: [
        "أنا أسمعك — خذي وقتك.",
        "من الطبيعي أن تشعري بالقلق أحيانًا.",
        "سأشرح لك كل شيء خطوة بخطوة.",
        "إذا كان هناك شيء يقلقك، قوليه دون تردّد.",
        "سنرى معًا ما هو طبيعي وما يحتاج إلى متابعة.",
      ],
      sections: [
        {
          title: "رسائل جاهزة",
          items: [
            "أنا أسمعك — خذي وقتك.",
            "من الطبيعي أن تشعري بالقلق أحيانًا.",
            "هذا الفحص يساعدنا للتأكد من نمو الطفل بشكل جيد.",
            "سنرى معًا ما هو طبيعي وما يحتاج إلى متابعة.",
            "إذا احتاجت النتيجة لمتابعة إضافية، سنوجّهك بهدوء إلى الخطوة المناسبة.",
          ],
        },
        {
          title: "أسئلة قبل الاستشارة",
          items: [
            "كيف تشعرين اليوم؟",
            "ما الذي يقلقك أكثر؟",
            "هل لاحظت أي أعراض جديدة؟",
            "هل تفهمين سبب هذا الفحص أو الموعد؟",
            "هل تريدين أن أعيد الشرح بطريقة أبسط؟",
          ],
        },
        {
          title: "نصائح لشرح الفحوصات",
          items: [
            "اشرحي هدف الفحص بكلمات بسيطة.",
            "وضّحي لماذا هذا الموعد مهم لصحتها وصحة طفلها.",
            "صفي ما سيحدث خلال الفحص دون تهويل.",
            "أخبريها متى تكون هناك حاجة إلى متابعة إضافية إذا لزم الأمر.",
          ],
        },
        {
          title: "ما يجب تجنّبه في الكلام",
          items: [
            "لا تبالغي.",
            "تجنّبي: «هذا أمر طبيعي فقط».",
            "تجنّبي: «اصبري وانتهى الأمر».",
            "تجنّبي: «هذا غير مهم».",
            "تجنّبي مقارنة الحامل بغيرها.",
          ],
        },
      ],
    },
    {
      id: "emotional",
      title: "تقنيات الدعم العاطفي",
      subtitle: "مرافقة القلق والخوف والمشاعر خلال الحمل والولادة",
      intro:
        "قد يصاحب الحمل قلق وخوف وبكاء أو شعور بعدم اليقين. الدعم العاطفي الجيد يساعد الحامل على الشعور بالفهم وعدم الوحدة.",
      principlesTitle: "علامات يجب الانتباه لها",
      principles: [
        "خوف شديد ومتكرر.",
        "بكاء متكرر.",
        "توتر واضح أثناء الكلام.",
        "صعوبة في النوم.",
        "أسئلة قلِقة كثيرة.",
        "الشعور بالعجز أو الوحدة.",
      ],
      phrasesTitle: "عبارات جاهزة",
      phrases: [
        "أنت في مكان آمن الآن.",
        "سنتابع هذا معك خطوة بخطوة.",
        "لست مضطرّة أن تكوني قوية طوال الوقت.",
        "طلب المساعدة جزء من الاعتناء بنفسك.",
      ],
      sections: [
        {
          title: "تمارين التنفس",
          items: [
            "استنشقي ببطء من الأنف.",
            "ازفري ببطء من الفم.",
            "كرّري ذلك من 4 إلى 6 مرات.",
            "اطلبي منها التركيز فقط على نفَسها لبضع ثوانٍ.",
          ],
        },
        {
          title: "رسائل طمأنة",
          items: [
            "ما تشعرين به مفهوم ومسموع.",
            "أنت لست وحدك.",
            "سنتقدّم خطوة بخطوة.",
            "طلب المساعدة لا يعني الضعف.",
          ],
        },
        {
          title: "متى أحوّل لطلب دعم متخصّص؟",
          items: [
            "عندما يمنع الخوف الشديد النوم أو الأكل.",
            "انهيارات عاطفية متكرّرة.",
            "رفض كامل للمتابعة.",
            "أفكار سوداء، عنف منزلي، أو غياب شديد للدعم.",
          ],
        },
        {
          title: "كيف أهدّئ الحامل؟",
          items: [
            "ابدئي بصوت هادئ وبطيء.",
            "اجلسي على مستوى عينيها إن أمكن.",
            "أعطي تعليمات قصيرة وواضحة.",
            "شجّعي على التنفس المنتظم.",
            "تجنّبي العبارات التي تقلّل من مشاعرها.",
          ],
        },
      ],
    },
    {
      id: "birthPrep",
      title: "توجيه التحضير للولادة",
      subtitle: "شرح المخاض، الاستعداد، التنفس وما يجب تحضيره",
      intro:
        "التحضير للولادة يساعد الحامل على فهم ما قد يحدث، ومعرفة متى تذهب إلى المنشأة الصحية، وما تأخذه معها، وكيف تتعامل مع القلق والألم.",
      principlesTitle: "محاور التغطية",
      principles: [
        "علامات اقتراب المخاض.",
        "الفرق بين الألم الطبيعي وبداية المخاض.",
        "ما الذي يجب أن تأخذه المرأة.",
        "ما الذي يحدث عند الوصول.",
        "كيفية شرح التنفس والوضعيات.",
      ],
      sections: [
        {
          title: "علامات المخاض",
          items: [
            "تقلّصات منتظمة تزداد قوة وتقاربًا.",
            "نزول ماء الجنين.",
            "نزيف غير معتاد.",
            "ألم واضح ومتزايد.",
          ],
        },
        {
          title: "حقيبة الولادة",
          items: [
            "ملف المتابعة.",
            "نتائج الفحوصات.",
            "بطاقة الهوية.",
            "ملابس للأم والمولود.",
            "مستلزمات النظافة.",
            "أرقام اتصال مهمّة.",
          ],
        },
        {
          title: "متى تذهب؟",
          items: [
            "عندما تصبح التقلّصات منتظمة ومؤلمة.",
            "عند تسرّب السائل الأمنيوسي.",
            "في حالة النزيف.",
            "إذا قلّت حركات الجنين.",
            "صداع شديد، تشوّش الرؤية أو ألم شديد.",
          ],
        },
        {
          title: "ماذا يحدث عند الوصول؟",
          items: [
            "يتم استقبالها وتقييم حالتها العامة.",
            "فحص العلامات الحيوية والأعراض.",
            "تحديد ما إذا كان المخاض قد بدأ أم تكفي المتابعة.",
            "إخبارها خطوة بخطوة بما سيحدث.",
          ],
        },
      ],
    },
    {
      id: "pain",
      title: "الإدارة الطبيعية للألم",
      subtitle: "طرق غير دوائية لتخفيف الألم وزيادة الراحة",
      intro:
        "ليس كل ألم يستلزم تدخّلاً طبيًا فوريًا. أحيانًا تساعد الوضعيات والتنفس والحركة وبيئة هادئة على تخفيف التوتر وتحسين الراحة.",
      principlesTitle: "وسائل الراحة",
      principles: [
        "تغيير الوضعية.",
        "مشي خفيف.",
        "تنفس منتظم.",
        "تدليك خفيف.",
        "دفء على أسفل الظهر.",
        "تقليل الضوضاء.",
        "وجود شخص داعم.",
      ],
      sections: [
        {
          title: "تقنيات غير دوائية",
          items: [
            "تغيير الوضعية حسب الراحة.",
            "مشي خفيف إن أمكن.",
            "تنفس منتظم مع كل تقلّص.",
            "تدليك خفيف على أسفل الظهر.",
            "استعمال الدفء عند الملاءمة.",
            "إضاءة خافتة وضوضاء أقل.",
          ],
        },
        {
          title: "كلمات أثناء الألم",
          items: [
            "جرّبي وضعية أكثر راحة.",
            "ركّزي على التنفس مع كل تقلّص.",
            "سنجد معًا ما يخفّف عنك.",
            "أنت تقومين بعمل جيد.",
          ],
        },
        {
          title: "متى يصبح الألم مقلقًا؟",
          items: [
            "إذا كان الألم شديدًا جدًا وغير معتاد.",
            "إذا صاحبه نزيف.",
            "إذا صاحبه دوار شديد أو ضيق تنفّس.",
            "إذا تدهورت الحالة العامة أو ظهرت علامة خطر واضحة.",
          ],
        },
      ],
    },
    {
      id: "physiology",
      title: "احترام العمليات الفسيولوجية",
      subtitle: "دعم الولادة الطبيعية وتقليل التدخّل غير الضروري",
      intro:
        "حين تسير الأمور طبيعيًا، يحتاج الجسم إلى الأمان والحركة والشرح أكثر مما يحتاج إلى تدخّل مفرط.",
      principlesTitle: "مبادئ أساسية",
      principles: [
        "احترام إيقاع الجسم.",
        "تشجيع الحركة.",
        "شرح كل إجراء قبل تنفيذه.",
        "احترام الخصوصية.",
        "تخفيف التوتر والضوضاء.",
        "عدم الاستعجال دون سبب واضح.",
      ],
      sections: [
        {
          title: "مبادئ المرافقة",
          items: [
            "احترام إيقاع الجسم.",
            "تشجيع الحركة والوضعيات المريحة.",
            "شرح أي إجراء قبل القيام به.",
            "احترام الموافقة والخصوصية.",
          ],
        },
        {
          title: "ما يدعم الولادة الطبيعية",
          items: [
            "أجواء هادئة.",
            "إضاءة مريحة.",
            "شرح بسيط ومتكرّر.",
            "مرافق داعم.",
            "شعور المرأة بالاحترام والإصغاء.",
          ],
        },
        {
          title: "أخطاء يجب تجنّبها",
          items: [
            "كلمات قاسية أو غير لطيفة.",
            "أوامر كثيرة دون شرح.",
            "تجاهل الألم أو الخوف.",
            "تدخّلات مفرطة غير مبرّرة.",
            "انتهاك الخصوصية.",
          ],
        },
      ],
    },
  ],
  quickTools: {
    title: "أدوات عملية سريعة",
    dangerSignsTitle: "علامات الخطر أثناء الحمل",
    dangerSigns: [
      "نزيف مهبلي",
      "تسرّب سائل",
      "حُمى",
      "ألم شديد",
      "صداع شديد",
      "تشوّش الرؤية",
      "تورّم مفاجئ",
      "نقص أو غياب حركات الجنين",
      "تقيّؤ شديد ومتكرّر",
    ],
    dangerSignsFooter:
      "عند ظهور أي من هذه العلامات، يجب تحويل الحامل بسرعة لتقييم طبي أو إلى المنشأة المناسبة.",
    consultQuestionsTitle: "أسئلة جاهزة قبل الاستشارة",
    consultQuestions: [
      "هل ظهرت لديك أعراض جديدة؟",
      "هل حركات الطفل كالمعتاد؟",
      "هل لديك صداع أو تشوّش رؤية؟",
      "هل هناك نزيف أو تسرّب سائل؟",
      "هل تأخذين أدويتك بانتظام؟",
      "هل لديك أسئلة أو مخاوف تودّين طرحها اليوم؟",
    ],
    consultQuestionsFooter:
      "تساعد هذه الأسئلة على التقاط العلامات المهمة بسرعة وتنظيم الاستشارة.",
    triageTitle: "متى نطمئن ومتى نحوّل؟",
    triage: [
      {
        label: "طمأنة بسيطة",
        items: ["غثيان خفيف", "تعب طفيف", "إمساك", "حرقة معدة خفيفة", "ألم ظهر خفيف"],
      },
      {
        label: "متابعة لصيقة",
        items: ["تقيّؤ متكرر", "تورّم ملحوظ", "قلق شديد", "أعراض بولية", "ألم متزايد"],
      },
      {
        label: "تحويل عاجل",
        items: [
          "نزيف",
          "تسرّب سائل",
          "صداع شديد مع تشوّش رؤية",
          "ألم شديد",
          "حُمى",
          "نقص أو غياب حركات الجنين",
        ],
      },
    ],
    triageFooter:
      "هذا يساعد على التمييز بين ما يطمئن، وما يحتاج متابعة لصيقة، وما يستوجب تحويلًا عاجلًا.",
    supportiveTitle: "رسائل دعم للحامل",
    supportive: [
      "كل سؤال لديك مهم.",
      "من حقّك أن تفهمي ما يحدث في جسمك.",
      "إذا شعرت أن شيئًا ليس طبيعيًا، لا تتردّدي في طلب المساعدة.",
      "المتابعة المنتظمة تساعد على إبقاء كل شيء على الطريق الصحيح.",
      "الاعتناء بنفسك جزء من الاعتناء بطفلك.",
    ],
  },
};

const CONTENT: Record<Locale, MidwifeTrainingContent> = { en: EN, fr: FR, ar: AR };

export function getMidwifeTraining(locale: Locale): MidwifeTrainingContent {
  return CONTENT[locale] ?? EN;
}
