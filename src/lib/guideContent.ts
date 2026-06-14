// Multilingual content for the Health Guide.
import type { Locale } from "@/lib/i18n";

type L<T> = { en: T; fr: T; ar: T };

export function pick<T>(loc: Locale, l: L<T>): T {
  return l[loc] ?? l.en;
}

// Helper to localize lists with locale-prefixed objects
function L<T>(en: T, fr: T, ar: T): L<T> {
  return { en, fr, ar };
}

export const GUIDE = {
  disclaimer: L(
    "Educational content — not a substitute for medical advice. Recommendations may vary depending on your health and local protocols.",
    "Contenu éducatif — ne remplace pas un avis médical. Les recommandations peuvent varier selon votre état de santé et les protocoles locaux.",
    "محتوى تثقيفي — لا يغني عن الاستشارة الطبية. قد تختلف التوصيات حسب حالتك الصحية والبروتوكولات المحلية."
  ),
  hub: {
    title: L("Health Guide", "Guide Santé", "الدليل الصحي"),
    subtitle: L(
      "Trusted information for every stage of your pregnancy.",
      "Informations fiables pour chaque étape de votre grossesse.",
      "معلومات موثوقة لكل مرحلة من مراحل حملك."
    ),
    cards: {
      tests: L("Tests & Medical Checkups", "Examens & Suivi Médical", "الفحوصات والمتابعة الطبية"),
      symptoms: L("Symptoms & When to Seek Help", "Symptômes & Quand Consulter", "الأعراض ومتى تطلبين المساعدة"),
      prep: L("Preparing for My Appointment", "Préparer Ma Consultation", "التحضير للموعد"),
      conditions: L("Special Conditions", "Situations Particulières", "حالات خاصة"),
      daily: L("Daily & General Advice", "Conseils Quotidiens", "نصائح يومية"),
      structures: L("Healthcare & Emergency", "Établissements & Urgences", "المرافق الصحية والطوارئ"),
      breastfeeding: L("Breastfeeding", "Allaitement", "الرضاعة الطبيعية"),
      postpartum: L("Postpartum", "Post-Partum", "ما بعد الولادة"),
    },
  },
  labels: {
    purpose: L("Purpose", "Objectif", "الغرض"),
    instructions: L("Instructions", "Instructions", "تعليمات"),
    simpleRules: L("Simple Rules", "Règles simples", "قواعد بسيطة"),
    symptoms: L("Symptoms", "Symptômes", "الأعراض"),
    whatCanHelp: L("What can help", "Ce qui peut aider", "ما الذي قد يساعد"),
    recommendations: L("Recommendations", "Recommandations", "توصيات"),
    diagnosedIf: L("Diagnosed if", "Diagnostiqué si", "يُشخَّص إذا"),
    monitoringTargets: L("Monitoring Targets", "Objectifs de suivi", "أهداف المتابعة"),
    alert: L("Alert", "Alerte", "تنبيه"),
    emergency: L("Emergency", "Urgence", "طوارئ"),
    addAppointment: L("Add Appointment", "Ajouter un rendez-vous", "إضافة موعد"),
    printQuestions: L("Print Questions", "Imprimer les questions", "طباعة الأسئلة"),
    comingSoon: L("Coming soon", "Bientôt disponible", "قريبًا"),
  },
} as const;

// ============ TESTS ============
export const TESTS = {
  intro: L(
    "Recommended tests may vary depending on your health condition and local medical protocols. The list below is a general reference.",
    "Les examens recommandés peuvent varier selon votre état de santé et les protocoles locaux. La liste ci-dessous est une référence générale.",
    "قد تختلف الفحوصات الموصى بها حسب حالتك الصحية والبروتوكولات المحلية. القائمة أدناه هي مرجع عام."
  ),
  trimesters: [
    {
      title: L("First Trimester", "Premier Trimestre", "الثلث الأول"),
      emoji: "🌱",
      items: [
        {
          name: L("First Ultrasound / Dating Scan", "Première Échographie / Datation", "الموجات فوق الصوتية الأولى / تحديد العمر"),
          purpose: L(
            ["Confirm gestational age", "Verify early pregnancy development", "Set the correct follow-up timeline"],
            ["Confirmer l'âge gestationnel", "Vérifier le développement précoce", "Établir le bon calendrier de suivi"],
            ["تأكيد عمر الحمل", "التحقق من تطور الحمل المبكر", "تحديد الجدول الزمني الصحيح للمتابعة"]
          ),
        },
        {
          name: L("Blood Type & Rh Factor", "Groupe Sanguin & Facteur Rh", "فصيلة الدم وعامل الريسوس"),
          purpose: L(
            ["Identify blood group", "Detect whether additional monitoring is needed if Rh negative"],
            ["Identifier le groupe sanguin", "Détecter si un suivi supplémentaire est nécessaire en cas de Rh négatif"],
            ["تحديد فصيلة الدم", "الكشف عن الحاجة لمتابعة إضافية في حال Rh سلبي"]
          ),
        },
        {
          name: L("Complete Blood Count (CBC / NFS)", "Numération Formule Sanguine (NFS)", "تعداد الدم الكامل (CBC / NFS)"),
          purpose: L(
            ["Screen for anemia", "Evaluate overall health condition"],
            ["Dépister l'anémie", "Évaluer l'état de santé général"],
            ["الكشف عن فقر الدم", "تقييم الحالة الصحية العامة"]
          ),
        },
        {
          name: L("Urine Test", "Analyse d'Urine", "تحليل البول"),
          purpose: L(
            ["Detect urinary tract infections", "Check for protein in urine"],
            ["Détecter les infections urinaires", "Rechercher des protéines dans l'urine"],
            ["الكشف عن التهابات المسالك البولية", "التحقق من البروتين في البول"]
          ),
        },
        {
          name: L("Basic Infection Screening", "Dépistage Infectieux de Base", "فحص العدوى الأساسية"),
          purpose: L(["HIV", "Syphilis", "Hepatitis B"], ["VIH", "Syphilis", "Hépatite B"], ["فيروس نقص المناعة", "الزهري", "التهاب الكبد B"]),
          note: L("Depending on local protocol.", "Selon le protocole local.", "حسب البروتوكول المحلي."),
        },
      ],
    },
    {
      title: L("Second Trimester", "Deuxième Trimestre", "الثلث الثاني"),
      emoji: "🌸",
      items: [
        {
          name: L("Morphology Ultrasound (Anatomy Scan)", "Échographie Morphologique", "الموجات فوق الصوتية المورفولوجية"),
          purpose: L(
            ["Examine fetal anatomy", "Monitor growth", "Evaluate major organs"],
            ["Examiner l'anatomie fœtale", "Surveiller la croissance", "Évaluer les organes majeurs"],
            ["فحص تشريح الجنين", "متابعة النمو", "تقييم الأعضاء الرئيسية"]
          ),
          note: L("Usually between 18–21 weeks.", "Généralement entre 18 et 21 semaines.", "عادة بين الأسبوع 18 و 21."),
        },
        {
          name: L("Gestational Diabetes Test (OGTT / HGPO)", "Test de Diabète Gestationnel (HGPO)", "اختبار سكري الحمل (HGPO)"),
          purpose: L(
            ["This test helps determine how your body handles sugar during pregnancy. Detecting gestational diabetes early helps improve monitoring and care for both you and your baby."],
            ["Ce test aide à déterminer comment votre corps gère le sucre pendant la grossesse. Détecter le diabète gestationnel tôt améliore le suivi et les soins pour vous et votre bébé."],
            ["يساعد هذا الاختبار في تحديد كيفية تعامل جسمك مع السكر أثناء الحمل. الكشف المبكر عن سكري الحمل يحسن المتابعة والرعاية لك ولطفلك."]
          ),
          note: L(
            "Usually between 24–28 weeks if risk factors exist or per local protocol.",
            "Habituellement entre 24 et 28 semaines en cas de facteurs de risque ou selon le protocole local.",
            "عادة بين الأسبوع 24 و 28 إذا وُجدت عوامل خطر أو حسب البروتوكول المحلي."
          ),
        },
        {
          name: L("Blood Pressure & Urine Monitoring", "Suivi Tension & Urine", "متابعة ضغط الدم والبول"),
          purpose: L(
            ["Early detection of high blood pressure", "Protein in urine", "Screening for preeclampsia"],
            ["Détection précoce de l'hypertension", "Protéines dans l'urine", "Dépistage de la prééclampsie"],
            ["الكشف المبكر عن ارتفاع ضغط الدم", "البروتين في البول", "فحص ما قبل تسمم الحمل"]
          ),
        },
      ],
    },
    {
      title: L("Third Trimester", "Troisième Trimestre", "الثلث الثالث"),
      emoji: "🌷",
      items: [
        {
          name: L("Growth & Position Monitoring", "Suivi de Croissance et Position", "متابعة النمو والوضعية"),
          purpose: L(
            ["Baby's position (head-down or not)", "Fetal movement", "Symptoms requiring monitoring"],
            ["Position du bébé (tête en bas ou non)", "Mouvement fœtal", "Symptômes à surveiller"],
            ["وضعية الطفل (مقلوب أم لا)", "حركة الجنين", "الأعراض التي تستدعي المتابعة"]
          ),
        },
        {
          name: L("Blood Pressure Monitoring", "Suivi de la Tension", "متابعة ضغط الدم"),
          purpose: L(["At every visit"], ["À chaque visite"], ["في كل زيارة"]),
        },
        {
          name: L("Urine Testing", "Analyse d'Urine", "تحليل البول"),
          purpose: L(
            ["Protein", "Infection signs", "Other abnormalities"],
            ["Protéines", "Signes d'infection", "Autres anomalies"],
            ["البروتين", "علامات العدوى", "تشوهات أخرى"]
          ),
        },
        {
          name: L("Birth Preparation", "Préparation à l'Accouchement", "التحضير للولادة"),
          purpose: L(
            ["Signs of labor", "Warning signs requiring urgent care", "Delivery preparation"],
            ["Signes de travail", "Signes d'alerte nécessitant des soins urgents", "Préparation à l'accouchement"],
            ["علامات المخاض", "علامات التحذير التي تتطلب رعاية عاجلة", "التحضير للولادة"]
          ),
        },
      ],
    },
  ],
  values: {
    title: L("Important Medical Values", "Valeurs Médicales Importantes", "قيم طبية مهمة"),
    diabetes: {
      title: L("Gestational Diabetes (75 g OGTT)", "Diabète Gestationnel (75 g HGPO)", "سكري الحمل (HGPO 75 غ)"),
      diagnosis: L(
        ["Fasting glucose ≥ 5.6 mmol/L (1.01 g/L)", "OR 2-hour glucose ≥ 7.8 mmol/L (1.40 g/L)"],
        ["Glycémie à jeun ≥ 5,6 mmol/L (1,01 g/L)", "OU glycémie 2 h ≥ 7,8 mmol/L (1,40 g/L)"],
        ["سكر صائم ≥ 5.6 mmol/L (1.01 g/L)", "أو سكر بعد ساعتين ≥ 7.8 mmol/L (1.40 g/L)"]
      ),
      targets: L(
        ["Fasting < 5.3 mmol/L (0.95 g/L)", "1 hour after meals < 7.8 mmol/L (1.40 g/L)", "2 hours after meals < 6.4 mmol/L (1.15 g/L)"],
        ["À jeun < 5,3 mmol/L (0,95 g/L)", "1 h après repas < 7,8 mmol/L (1,40 g/L)", "2 h après repas < 6,4 mmol/L (1,15 g/L)"],
        ["صائم < 5.3 mmol/L (0.95 g/L)", "ساعة بعد الأكل < 7.8 mmol/L (1.40 g/L)", "ساعتين بعد الأكل < 6.4 mmol/L (1.15 g/L)"]
      ),
    },
    anemia: {
      title: L("Anemia", "Anémie", "فقر الدم"),
      items: L(
        ["Hemoglobin < 11 g/dL in first or third trimester", "Hemoglobin < 10.5 g/dL in second trimester"],
        ["Hémoglobine < 11 g/dL au 1er ou 3ème trimestre", "Hémoglobine < 10,5 g/dL au 2ème trimestre"],
        ["الهيموغلوبين < 11 g/dL في الثلث الأول أو الثالث", "الهيموغلوبين < 10.5 g/dL في الثلث الثاني"]
      ),
    },
    bp: {
      title: L("Blood Pressure", "Tension Artérielle", "ضغط الدم"),
      items: L(
        ["BP ≥ 140/90 mmHg after 20 weeks with protein in urine or concerning symptoms may indicate preeclampsia."],
        ["TA ≥ 140/90 mmHg après 20 semaines avec protéines dans l'urine ou symptômes peut indiquer une prééclampsie."],
        ["ضغط الدم ≥ 140/90 mmHg بعد الأسبوع 20 مع وجود بروتين في البول أو أعراض مقلقة قد يشير إلى ما قبل تسمم الحمل."]
      ),
    },
  },
  alert: L(
    "If your blood sugar readings repeatedly exceed the targets, contact your doctor or midwife. If your hemoglobin is low, you may need iron supplements or additional follow-up.",
    "Si vos glycémies dépassent régulièrement les objectifs, contactez votre médecin ou sage-femme. Si votre hémoglobine est basse, vous pourriez avoir besoin de suppléments de fer ou d'un suivi supplémentaire.",
    "إذا تجاوزت قراءات سكر الدم الأهداف بشكل متكرر، اتصلي بطبيبك أو القابلة. إذا كان الهيموغلوبين منخفضًا، فقد تحتاجين إلى مكملات الحديد أو متابعة إضافية."
  ),
};

// ============ SYMPTOMS ============
export const SYMPTOMS = {
  commonTitle: L("Common Symptoms", "Symptômes Courants", "أعراض شائعة"),
  followUpTitle: L("Symptoms Requiring Medical Follow-Up Soon", "Symptômes nécessitant un suivi médical rapide", "أعراض تستدعي متابعة طبية قريبة"),
  emergencyTitle: L("Emergency Symptoms", "Symptômes d'Urgence", "أعراض طارئة"),
  common: [
    {
      name: L("Nausea", "Nausées", "الغثيان"),
      note: L(
        "This symptom can be common during pregnancy, especially depending on the stage.",
        "Ce symptôme peut être courant pendant la grossesse, en fonction du stade.",
        "هذا العرض شائع أثناء الحمل، خاصة حسب المرحلة."
      ),
      help: L(
        ["Small meals", "Sip water gradually", "Avoid unpleasant smells", "Rest"],
        ["Petits repas", "Boire de l'eau progressivement", "Éviter les odeurs désagréables", "Repos"],
        ["وجبات صغيرة", "ارتشفي الماء تدريجيًا", "تجنبي الروائح المزعجة", "الراحة"]
      ),
    },
    {
      name: L("Fatigue", "Fatigue", "الإرهاق"),
      note: L(
        "This symptom can be common during pregnancy, especially depending on the stage.",
        "Ce symptôme peut être courant pendant la grossesse.",
        "هذا العرض شائع أثناء الحمل."
      ),
      help: L(
        ["More sleep", "Reduce stress", "CBC/NFS test if severe or persistent"],
        ["Plus de sommeil", "Réduire le stress", "NFS si sévère ou persistant"],
        ["مزيد من النوم", "تقليل التوتر", "تحليل CBC إذا كان شديدًا أو مستمرًا"]
      ),
    },
    {
      name: L("Constipation", "Constipation", "الإمساك"),
      help: L(["Fiber", "Water", "Gentle movement"], ["Fibres", "Eau", "Mouvement doux"], ["الألياف", "الماء", "حركة لطيفة"]),
    },
    {
      name: L("Heartburn", "Brûlures d'estomac", "حرقة المعدة"),
      help: L(
        ["Smaller meals", "Avoid lying down right after eating", "Seek advice if severe"],
        ["Repas plus petits", "Éviter de s'allonger après manger", "Consulter si sévère"],
        ["وجبات أصغر", "تجنبي الاستلقاء بعد الأكل مباشرة", "اطلبي النصيحة إذا كان شديدًا"]
      ),
    },
  ],
  followUp: L(
    [
      "Repeated vomiting preventing eating or drinking",
      "Pain or burning during urination",
      "Severe or persistent headaches",
      "Headache with blurred vision, swelling, or upper abdominal pain",
      "Significant swelling",
      "Increasing pain",
      "Severe anxiety or distress",
    ],
    [
      "Vomissements répétés empêchant de manger ou boire",
      "Douleur ou brûlure en urinant",
      "Maux de tête sévères ou persistants",
      "Mal de tête avec vision floue, gonflement ou douleur abdominale haute",
      "Gonflement important",
      "Douleur croissante",
      "Anxiété ou détresse sévère",
    ],
    [
      "قيء متكرر يمنع الأكل أو الشرب",
      "ألم أو حرقة عند التبول",
      "صداع شديد أو مستمر",
      "صداع مع رؤية ضبابية أو تورم أو ألم في أعلى البطن",
      "تورم ملحوظ",
      "ألم متزايد",
      "قلق أو ضيق شديد",
    ]
  ),
  emergency: L(
    ["Bleeding", "Fluid leakage", "Severe abdominal pain", "Fever", "Reduced or absent fetal movement", "Severe headache with blurred vision", "Severe shortness of breath", "Fainting"],
    ["Saignement", "Perte de liquide", "Douleur abdominale sévère", "Fièvre", "Mouvements fœtaux réduits ou absents", "Mal de tête sévère avec vision floue", "Essoufflement sévère", "Évanouissement"],
    ["نزيف", "تسرب السوائل", "ألم شديد في البطن", "حمى", "قلة أو غياب حركة الجنين", "صداع شديد مع رؤية ضبابية", "ضيق تنفس شديد", "إغماء"]
  ),
  emergencyText: L(
    "Go immediately to a healthcare facility or contact your reference maternity center. Do not wait until tomorrow.",
    "Allez immédiatement dans un établissement de santé ou contactez votre maternité de référence. N'attendez pas demain.",
    "اذهبي فورًا إلى مرفق صحي أو اتصلي بمركز الأمومة المرجعي. لا تنتظري حتى الغد."
  ),
};

// ============ APPOINTMENT PREP ============
export const APPT_PREP = {
  intro: L(
    "Bring this list to your next appointment so nothing important gets forgotten.",
    "Apportez cette liste à votre prochain rendez-vous pour ne rien oublier.",
    "أحضري هذه القائمة معك إلى موعدك القادم حتى لا تنسي شيئًا مهمًا."
  ),
  sectionTitle: L("Suggested Questions Before Your Appointment", "Questions suggérées avant votre rendez-vous", "أسئلة مقترحة قبل موعدك"),
  questions: [
    {
      q: L("What tests do I need at this stage?", "Quels examens dois-je faire à ce stade ?", "ما الفحوصات التي أحتاجها في هذه المرحلة؟"),
      a: L(
        ["First trimester: basic blood tests, urine test, first ultrasound", "Second trimester: anatomy scan, BP and weight monitoring, diabetes screening if requested", "Third trimester: growth monitoring, fetal position, BP, urine, birth preparation"],
        ["1er trimestre : analyses sanguines de base, analyse d'urine, première échographie", "2ème trimestre : échographie morphologique, suivi TA et poids, dépistage du diabète si demandé", "3ème trimestre : suivi de croissance, position fœtale, TA, urine, préparation à l'accouchement"],
        ["الثلث الأول: تحاليل دم أساسية، تحليل بول، أول موجات فوق صوتية", "الثلث الثاني: موجات تشريحية، متابعة ضغط ووزن، فحص السكري إذا طُلب", "الثلث الثالث: متابعة النمو، وضعية الجنين، ضغط، بول، التحضير للولادة"]
      ),
    },
    {
      q: L("Are these symptoms normal?", "Ces symptômes sont-ils normaux ?", "هل هذه الأعراض طبيعية؟"),
      a: L(
        ["Mild nausea, fatigue, constipation, and heartburn can be common. If symptoms become severe, persistent, or unusual, discuss them with a healthcare professional."],
        ["Nausées légères, fatigue, constipation et brûlures d'estomac sont fréquentes. Si les symptômes deviennent sévères, persistants ou inhabituels, discutez-en avec un professionnel."],
        ["الغثيان الخفيف، الإرهاق، الإمساك وحرقة المعدة قد تكون شائعة. إذا أصبحت الأعراض شديدة أو مستمرة أو غير معتادة، ناقشيها مع متخصص صحي."]
      ),
    },
    {
      q: L("What should I monitor at home?", "Que dois-je surveiller à la maison ?", "ماذا يجب أن أراقب في المنزل؟"),
      a: L(
        ["Baby movement", "Bleeding", "Fluid leakage", "Severe headache", "Blurred vision", "Fever", "Severe pain", "BP or blood sugar if prescribed"],
        ["Mouvement du bébé", "Saignement", "Perte de liquide", "Mal de tête sévère", "Vision floue", "Fièvre", "Douleur sévère", "TA ou glycémie si prescrites"],
        ["حركة الطفل", "النزيف", "تسرب السوائل", "صداع شديد", "رؤية ضبابية", "حمى", "ألم شديد", "ضغط الدم أو السكر إذا وُصف"]
      ),
    },
    {
      q: L("When should I go immediately to a healthcare facility?", "Quand dois-je aller immédiatement à l'hôpital ?", "متى يجب أن أذهب فورًا إلى مرفق صحي؟"),
      a: L(
        ["Bleeding", "Fluid leakage", "Reduced fetal movement", "Fever", "Severe headache", "Blurred vision", "Severe pain"],
        ["Saignement", "Perte de liquide", "Mouvements fœtaux réduits", "Fièvre", "Mal de tête sévère", "Vision floue", "Douleur sévère"],
        ["نزيف", "تسرب السوائل", "قلة حركة الجنين", "حمى", "صداع شديد", "رؤية ضبابية", "ألم شديد"]
      ),
    },
    {
      q: L("Do I need additional follow-up because of my history?", "Ai-je besoin d'un suivi supplémentaire ?", "هل أحتاج إلى متابعة إضافية بسبب تاريخي الطبي؟"),
      a: L(
        ["Additional monitoring may be needed for:", "• Diabetes", "• High blood pressure", "• Anemia", "• Thyroid disease", "• Previous cesarean section", "• Previous gestational diabetes"],
        ["Un suivi supplémentaire peut être nécessaire pour :", "• Diabète", "• Hypertension", "• Anémie", "• Maladie thyroïdienne", "• Césarienne antérieure", "• Diabète gestationnel antérieur"],
        ["قد تكون هناك حاجة لمتابعة إضافية في حالة:", "• السكري", "• ارتفاع ضغط الدم", "• فقر الدم", "• أمراض الغدة الدرقية", "• ولادة قيصرية سابقة", "• سكري حمل سابق"]
      ),
    },
    {
      q: L("What should I bring to my next appointment?", "Que dois-je apporter à mon prochain rendez-vous ?", "ماذا يجب أن أحضر إلى موعدي القادم؟"),
      a: L(
        ["Pregnancy follow-up file", "Test results", "Medication list", "Symptom notes", "Written questions"],
        ["Dossier de suivi de grossesse", "Résultats d'examens", "Liste des médicaments", "Notes sur les symptômes", "Questions écrites"],
        ["ملف متابعة الحمل", "نتائج الفحوصات", "قائمة الأدوية", "ملاحظات حول الأعراض", "أسئلة مكتوبة"]
      ),
    },
  ],
};

// ============ CONDITIONS ============
export const CONDITIONS = {
  gd: {
    title: L("Gestational Diabetes", "Diabète Gestationnel", "سكري الحمل"),
    emoji: "🩸",
    recs: L(
      ["Divide meals throughout the day", "Reduce fast sugars if advised", "Measure blood sugar according to plan", "Record results", "Contact healthcare team if high readings repeat"],
      ["Répartir les repas dans la journée", "Réduire les sucres rapides si conseillé", "Mesurer la glycémie selon le plan", "Noter les résultats", "Contacter l'équipe si lectures élevées répétées"],
      ["قسّمي الوجبات على مدار اليوم", "قللي السكريات السريعة إذا نُصح بذلك", "قيسي السكر حسب الخطة", "سجّلي النتائج", "اتصلي بالفريق الطبي إذا تكررت القراءات المرتفعة"]
    ),
  },
  insulinDiabetes: {
    title: L("Diabetes on Insulin", "Diabète sous Insuline", "السكري بالأنسولين"),
    emoji: "💉",
    recs: L(
      ["Do not change insulin doses without medical advice", "Do not skip meals", "Monitor low blood sugar symptoms", "Maintain communication plan with healthcare team"],
      ["Ne modifiez pas les doses sans avis médical", "Ne sautez pas de repas", "Surveiller les symptômes d'hypoglycémie", "Maintenir un plan de communication avec l'équipe"],
      ["لا تغيّري جرعات الأنسولين دون استشارة طبية", "لا تتجاوزي الوجبات", "راقبي أعراض انخفاض السكر", "حافظي على التواصل مع الفريق الطبي"]
    ),
  },
  insulinTitle: L("Insulin During Pregnancy", "Insuline Pendant la Grossesse", "الأنسولين أثناء الحمل"),
  rapidInsulin: {
    title: L("Rapid-Acting Insulin", "Insuline Rapide", "الأنسولين سريع المفعول"),
    purpose: L(
      "Used to control blood sugar after meals.",
      "Utilisée pour contrôler la glycémie après les repas.",
      "يُستخدم للتحكم في سكر الدم بعد الوجبات."
    ),
    instructions: L(
      ["Inject immediately before meals or 10–15 minutes before depending on insulin type", "Meal must be ready before injection", "Do not delay eating after injection"],
      ["Injecter juste avant le repas ou 10–15 min avant selon le type", "Le repas doit être prêt avant l'injection", "Ne pas retarder le repas après l'injection"],
      ["احقني قبل الوجبة مباشرة أو قبلها بـ 10-15 دقيقة حسب نوع الأنسولين", "يجب أن تكون الوجبة جاهزة قبل الحقن", "لا تؤخري الأكل بعد الحقن"]
    ),
    rules: L(
      ["Prepare food first", "Take rapid insulin as prescribed", "Never skip the meal after injection", "Do not take rapid insulin if you are not going to eat"],
      ["Préparer d'abord la nourriture", "Prendre l'insuline rapide comme prescrit", "Ne jamais sauter le repas après l'injection", "Ne pas prendre d'insuline rapide si vous n'allez pas manger"],
      ["جهّزي الطعام أولاً", "خذي الأنسولين السريع كما هو موصوف", "لا تتخطي الوجبة أبدًا بعد الحقن", "لا تأخذي الأنسولين السريع إذا لن تأكلي"]
    ),
  },
  basalInsulin: {
    title: L("Long-Acting / Basal Insulin", "Insuline Lente / Basale", "الأنسولين طويل المفعول / الأساسي"),
    purpose: L(
      "Controls blood sugar between meals and overnight.",
      "Contrôle la glycémie entre les repas et la nuit.",
      "يتحكم في سكر الدم بين الوجبات وأثناء الليل."
    ),
    instructions: L(
      ["Usually taken once or twice daily", "Doses may change during pregnancy"],
      ["Pris une ou deux fois par jour", "Les doses peuvent changer pendant la grossesse"],
      ["يُؤخذ عادة مرة أو مرتين يوميًا", "قد تتغير الجرعات أثناء الحمل"]
    ),
    rules: L(
      ["Take at the same time daily when possible", "Never change dose or timing alone", "Monitor blood sugar as instructed", "Contact healthcare team for missed doses or abnormal readings"],
      ["Prendre à la même heure chaque jour si possible", "Ne jamais changer la dose ou l'horaire seule", "Surveiller la glycémie comme indiqué", "Contacter l'équipe pour doses manquées ou anomalies"],
      ["خذي في نفس الوقت يوميًا قدر الإمكان", "لا تغيّري الجرعة أو التوقيت بمفردك", "راقبي السكر كما هو موصى", "اتصلي بالفريق عند نسيان جرعة أو قراءات غير طبيعية"]
    ),
  },
  beforeMealsTitle: L("Before Meals", "Avant les Repas", "قبل الوجبات"),
  beforeMeals: L(
    ["Ensure food is ready", "Check blood sugar if instructed", "Take insulin exactly as prescribed", "Begin eating immediately after injection"],
    ["S'assurer que le repas est prêt", "Vérifier la glycémie si demandé", "Prendre l'insuline exactement comme prescrit", "Commencer à manger juste après l'injection"],
    ["تأكدي أن الطعام جاهز", "افحصي السكر إذا طُلب", "خذي الأنسولين كما هو موصوف بالضبط", "ابدئي بالأكل فور الحقن"]
  ),
  delayedMealTitle: L("If meals are delayed", "Si le repas est retardé", "إذا تأخرت الوجبة"),
  delayedMeal: L(
    "If you cannot eat, are vomiting, or your meal is delayed, do not take your rapid insulin dose on your own. If you already injected and cannot eat, there is a risk of hypoglycemia and urgent action may be required.",
    "Si vous ne pouvez pas manger, vomissez ou si le repas est retardé, ne prenez pas votre insuline rapide seule. Si vous avez déjà injecté, il y a un risque d'hypoglycémie nécessitant une action urgente.",
    "إذا لم تتمكني من الأكل أو كنت تتقيئين أو تأخرت الوجبة، فلا تأخذي جرعة الأنسولين السريع بمفردك. إذا حقنت بالفعل ولم تتمكني من الأكل، فهناك خطر انخفاض السكر."
  ),
  rapidAlert: L(
    "If you injected rapid insulin and could not eat, vomited, or your meal was delayed, monitor yourself immediately and seek medical advice.",
    "Si vous avez injecté de l'insuline rapide et n'avez pas pu manger, surveillez-vous immédiatement et demandez un avis médical.",
    "إذا حقنت الأنسولين السريع ولم تتمكني من الأكل أو تقيأت أو تأخرت وجبتك، راقبي نفسك فورًا واطلبي المشورة الطبية."
  ),
  hypo: {
    title: L("Hypoglycemia (Low Blood Sugar)", "Hypoglycémie", "نقص السكر في الدم"),
    note: L(
      "Every pregnant woman using insulin should carry a fast sugar source.",
      "Chaque femme enceinte sous insuline doit avoir du sucre rapide sur elle.",
      "يجب على كل امرأة حامل تستخدم الأنسولين أن تحمل مصدر سكر سريع."
    ),
    symptoms: L(
      ["Trembling", "Sweating", "Sudden hunger", "Palpitations", "Dizziness", "Weakness", "Difficulty concentrating", "Feeling faint"],
      ["Tremblements", "Sueurs", "Faim soudaine", "Palpitations", "Vertiges", "Faiblesse", "Difficulté à se concentrer", "Sensation de malaise"],
      ["ارتجاف", "تعرق", "جوع مفاجئ", "خفقان", "دوخة", "ضعف", "صعوبة في التركيز", "شعور بالإغماء"]
    ),
    action: L(
      ["If blood sugar < 0.7 g/L or symptoms appear:", "• Take fast-acting sugar immediately", "• Recheck according to medical instructions", "• Seek help if symptoms persist"],
      ["Si glycémie < 0,7 g/L ou symptômes :", "• Prendre du sucre rapide immédiatement", "• Recontrôler selon les instructions", "• Demander de l'aide si les symptômes persistent"],
      ["إذا كان السكر < 0.7 g/L أو ظهرت الأعراض:", "• خذي سكرًا سريع المفعول فورًا", "• أعيدي الفحص حسب التعليمات", "• اطلبي المساعدة إذا استمرت الأعراض"]
    ),
    carry: L(
      "Always carry a fast sugar source such as glucose tablets or a sugary drink.",
      "Ayez toujours sur vous une source de sucre rapide (comprimés de glucose, boisson sucrée).",
      "احملي دائمًا مصدر سكر سريع مثل أقراص الجلوكوز أو مشروب سكري."
    ),
  },
  safetyTitle: L("Important Safety Alerts", "Alertes de Sécurité Importantes", "تنبيهات أمان مهمة"),
  safetyAlerts: L(
    [
      "Do not change your insulin dose by yourself.",
      "Insulin needs may change during pregnancy. Regular follow-up is important.",
      "If high or low blood sugar repeats, contact your doctor or midwife.",
      "If you feel trembling, sweating, dizziness, or sudden hunger after insulin, check your blood sugar immediately.",
      "If you are sick, vomiting, or unable to eat, do not continue your treatment plan without medical advice.",
    ],
    [
      "Ne modifiez pas votre dose d'insuline seule.",
      "Les besoins en insuline peuvent changer pendant la grossesse. Un suivi régulier est important.",
      "Si l'hyper ou hypoglycémie se répète, contactez votre médecin ou sage-femme.",
      "Si vous ressentez tremblements, sueurs, vertiges ou faim soudaine après l'insuline, vérifiez votre glycémie immédiatement.",
      "Si vous êtes malade, vomissez ou ne pouvez pas manger, ne continuez pas votre traitement sans avis médical.",
    ],
    [
      "لا تغيّري جرعة الأنسولين بمفردك.",
      "قد تتغير احتياجات الأنسولين أثناء الحمل. المتابعة المنتظمة مهمة.",
      "إذا تكرر ارتفاع أو انخفاض السكر، اتصلي بطبيبك أو القابلة.",
      "إذا شعرت بارتجاف أو تعرق أو دوخة أو جوع مفاجئ بعد الأنسولين، افحصي السكر فورًا.",
      "إذا كنت مريضة أو تتقيئين أو لا تستطيعين الأكل، فلا تستمري في الخطة دون استشارة طبية.",
    ]
  ),
  urgentTitle: L("When to Seek Immediate Help", "Quand consulter en urgence", "متى تطلبين المساعدة الفورية"),
  urgent: L(
    ["Repeated low blood sugar episodes", "Loss of consciousness", "Unable to eat or drink", "Repeated vomiting", "Blood sugar remains abnormally high or low", "Unsure about insulin timing or meals"],
    ["Hypoglycémies répétées", "Perte de conscience", "Incapable de manger ou boire", "Vomissements répétés", "Glycémie anormalement haute ou basse", "Incertitude sur l'insuline ou les repas"],
    ["نوبات متكررة لانخفاض السكر", "فقدان الوعي", "عدم القدرة على الأكل أو الشرب", "قيء متكرر", "السكر يبقى مرتفعًا أو منخفضًا بشكل غير طبيعي", "عدم التأكد من توقيت الأنسولين أو الوجبات"]
  ),
  bp: {
    title: L("High Blood Pressure", "Hypertension Artérielle", "ارتفاع ضغط الدم"),
    emoji: "🩺",
    recs: L(
      ["Monitor blood pressure if prescribed", "Record headaches, blurred vision, swelling", "BP ≥ 140/90 with symptoms requires urgent evaluation"],
      ["Surveiller la TA si prescrit", "Noter maux de tête, vision floue, gonflements", "TA ≥ 140/90 avec symptômes = évaluation urgente"],
      ["راقبي الضغط إذا وُصف", "سجّلي الصداع والرؤية الضبابية والتورم", "ضغط ≥ 140/90 مع أعراض يستدعي تقييمًا عاجلاً"]
    ),
  },
  anemia: {
    title: L("Anemia", "Anémie", "فقر الدم"),
    emoji: "🩸",
    recs: L(
      ["Take iron if prescribed", "Eat iron-rich foods", "Report dizziness, palpitations, severe fatigue"],
      ["Prendre du fer si prescrit", "Manger des aliments riches en fer", "Signaler vertiges, palpitations, fatigue sévère"],
      ["خذي الحديد إذا وُصف", "تناولي أطعمة غنية بالحديد", "أبلغي عن الدوخة والخفقان والإرهاق الشديد"]
    ),
  },
  thyroid: {
    title: L("Thyroid Disorders", "Troubles Thyroïdiens", "اضطرابات الغدة الدرقية"),
    emoji: "🦋",
    recs: L(
      ["Do not stop medication without medical advice", "Blood tests may require monitoring", "Report any new symptoms"],
      ["Ne pas arrêter le traitement sans avis médical", "Les analyses peuvent nécessiter un suivi", "Signaler tout nouveau symptôme"],
      ["لا توقفي الدواء دون استشارة طبية", "قد تتطلب التحاليل متابعة", "أبلغي عن أي أعراض جديدة"]
    ),
  },
  csection: {
    title: L("Previous Cesarean / Complicated Pregnancy", "Césarienne antérieure / Grossesse compliquée", "ولادة قيصرية سابقة / حمل معقد"),
    emoji: "📋",
    recs: L(
      ["Follow designated reference maternity center", "Keep all previous medical reports", "Seek urgent care for severe pain, bleeding, or signs of early labor"],
      ["Suivre la maternité de référence désignée", "Conserver tous les rapports médicaux précédents", "Consulter en urgence pour douleur sévère, saignement ou signes de travail précoce"],
      ["تابعي مع مركز الأمومة المرجعي المحدد", "احتفظي بجميع التقارير الطبية السابقة", "اطلبي رعاية عاجلة عند ألم شديد أو نزيف أو علامات مخاض مبكر"]
    ),
  },
};

// ============ DAILY ADVICE ============
export const DAILY = {
  groups: [
    {
      title: L("Nutrition", "Alimentation", "التغذية"),
      emoji: "🥗",
      items: L(
        ["Drink water regularly", "Eat balanced meals", "Choose iron-rich foods", "Wash fruits and vegetables carefully", "Avoid undercooked meat or eggs", "Take prescribed supplements"],
        ["Boire de l'eau régulièrement", "Repas équilibrés", "Choisir des aliments riches en fer", "Bien laver fruits et légumes", "Éviter viande/œufs peu cuits", "Prendre les suppléments prescrits"],
        ["اشربي الماء بانتظام", "تناولي وجبات متوازنة", "اختاري أطعمة غنية بالحديد", "اغسلي الفواكه والخضروات جيدًا", "تجنبي اللحم أو البيض غير المطهو جيدًا", "خذي المكملات الموصوفة"]
      ),
    },
    {
      title: L("Physical Activity", "Activité Physique", "النشاط البدني"),
      emoji: "🚶‍♀️",
      items: L(
        ["Gentle movement is beneficial in uncomplicated pregnancy", "Daily walking is encouraged", "Stop exercise if dizziness, pain, or bleeding occurs", "Continue only within comfort level"],
        ["Le mouvement doux est bénéfique en grossesse non compliquée", "La marche quotidienne est encouragée", "Arrêter l'exercice si vertiges, douleur ou saignement", "Continuer dans la limite du confort"],
        ["الحركة اللطيفة مفيدة في الحمل غير المعقد", "يُشجَّع المشي اليومي", "أوقفي التمرين عند الدوخة أو الألم أو النزيف", "استمري ضمن مستوى الراحة"]
      ),
    },
    {
      title: L("Sleep & Rest", "Sommeil & Repos", "النوم والراحة"),
      emoji: "😴",
      items: L(
        ["Get enough sleep", "Side sleeping is often more comfortable", "Use a pillow between the legs if back or pelvic pain occurs"],
        ["Dormir suffisamment", "Le sommeil latéral est souvent plus confortable", "Utiliser un coussin entre les jambes en cas de douleur dorsale ou pelvienne"],
        ["احصلي على نوم كافٍ", "النوم على الجانب أكثر راحة غالبًا", "ضعي وسادة بين الساقين عند ألم الظهر أو الحوض"]
      ),
    },
    {
      title: L("Medications", "Médicaments", "الأدوية"),
      emoji: "💊",
      items: L(
        ["Do not start new medications without medical advice", "Do not stop chronic treatments without consulting a healthcare professional"],
        ["Ne commencez pas de nouveau médicament sans avis médical", "N'arrêtez pas un traitement chronique sans consulter un professionnel"],
        ["لا تبدئي أي دواء جديد دون استشارة طبية", "لا توقفي علاجًا مزمنًا دون استشارة متخصص"]
      ),
    },
    {
      title: L("Emotional Well-Being", "Bien-être Émotionnel", "الصحة النفسية"),
      emoji: "💗",
      items: L(
        ["Mood changes are common", "You do not need to be strong all the time", "Journaling may help", "Talk to someone you trust"],
        ["Les changements d'humeur sont fréquents", "Vous n'avez pas à être forte tout le temps", "Tenir un journal peut aider", "Parlez à une personne de confiance"],
        ["تقلبات المزاج شائعة", "لا يجب أن تكوني قوية طوال الوقت", "كتابة اليوميات قد تساعد", "تحدثي مع شخص تثقين به"]
      ),
    },
  ],
};

// ============ STRUCTURES ============
export const STRUCTURES = {
  intro: L(
    "This section is being prepared to integrate with local healthcare facilities.",
    "Cette section est en préparation pour s'intégrer aux établissements de santé locaux.",
    "هذا القسم قيد التحضير للتكامل مع المرافق الصحية المحلية."
  ),
  cards: [
    { title: L("PMI Centers", "Centres PMI", "مراكز PMI"), emoji: "🏥" },
    { title: L("Maternity Facilities", "Maternités", "مرافق الأمومة"), emoji: "👶" },
    { title: L("Midwives / Follow-Up", "Sages-femmes / Suivi", "القابلات / المتابعة"), emoji: "🤱" },
    { title: L("Reference Healthcare Facility", "Établissement de référence", "المرفق الصحي المرجعي"), emoji: "📍" },
  ],
  emergencyTitle: L("Emergency — When to Go Immediately", "Urgence — Quand y aller immédiatement", "طوارئ — متى تذهبين فورًا"),
  emergencySigns: L(
    ["Bleeding", "Fluid leakage", "Regular contractions", "Reduced or absent fetal movement", "Fever", "Severe pain", "Severe headache or dizziness"],
    ["Saignement", "Perte de liquide", "Contractions régulières", "Mouvements fœtaux réduits ou absents", "Fièvre", "Douleur sévère", "Mal de tête sévère ou vertiges"],
    ["نزيف", "تسرب السوائل", "تقلصات منتظمة", "قلة أو غياب حركة الجنين", "حمى", "ألم شديد", "صداع شديد أو دوخة"]
  ),
  emergencyText: L(
    "If any of these signs appear, go immediately to your reference healthcare facility or contact them urgently.",
    "Si l'un de ces signes apparaît, allez immédiatement dans votre établissement de référence ou contactez-le en urgence.",
    "إذا ظهرت أي من هذه العلامات، اذهبي فورًا إلى المرفق الصحي المرجعي أو اتصلي به بشكل عاجل."
  ),
  numbersTitle: L("Quick Emergency Numbers", "Numéros d'Urgence Rapides", "أرقام الطوارئ السريعة"),
  numbers: [
    { label: L("Police", "Police", "الشرطة"), number: "17" },
    { label: L("Green Police Line", "Ligne verte police", "الخط الأخضر للشرطة"), number: "1548" },
    { label: L("National Gendarmerie", "Gendarmerie Nationale", "الدرك الوطني"), number: "1055" },
  ],
};

// ============ BREASTFEEDING ============
export const BREASTFEEDING = {
  title: L("Breastfeeding Basics", "Bases de l'Allaitement", "أساسيات الرضاعة"),
  items: L(
    ["Early breastfeeding initiation is beneficial when possible", "Comfortable positioning improves latch", "Frequent feeding during the first days is common", "Seek help if severe pain or latch difficulty occurs", "Every beginning takes time and patience"],
    ["L'allaitement précoce est bénéfique quand c'est possible", "Une bonne position améliore la prise", "Les tétées fréquentes les premiers jours sont normales", "Demander de l'aide en cas de douleur ou difficulté de prise", "Chaque début demande du temps et de la patience"],
    ["البدء المبكر بالرضاعة مفيد عند الإمكان", "الوضعية المريحة تحسّن الالتقام", "الرضاعة المتكررة في الأيام الأولى أمر شائع", "اطلبي المساعدة عند الألم الشديد أو صعوبة الالتقام", "كل بداية تحتاج وقتًا وصبرًا"]
  ),
};

// ============ POSTPARTUM ============
export const POSTPARTUM = {
  title: L("After Delivery", "Après l'Accouchement", "بعد الولادة"),
  items: L(
    ["Bleeding after delivery can occur, but severe bleeding requires urgent care", "Fever, severe pain, or unusual odor require medical review", "Fatigue and emotional stress are common", "Severe sadness, emotional collapse, or intense anxiety require support", "Do not skip postpartum follow-up appointments"],
    ["Des saignements peuvent survenir, mais un saignement sévère nécessite des soins urgents", "Fièvre, douleur sévère ou odeur inhabituelle nécessitent une consultation", "Fatigue et stress émotionnel sont fréquents", "Tristesse sévère, effondrement émotionnel ou anxiété intense nécessitent un soutien", "Ne sautez pas les rendez-vous de suivi post-partum"],
    ["قد يحدث نزيف بعد الولادة، لكن النزيف الشديد يستدعي رعاية عاجلة", "الحمى أو الألم الشديد أو الرائحة غير العادية تتطلب مراجعة طبية", "الإرهاق والتوتر العاطفي شائعان", "الحزن الشديد أو الانهيار العاطفي أو القلق المكثف يتطلبان الدعم", "لا تتخطي مواعيد متابعة ما بعد الولادة"]
  ),
};
