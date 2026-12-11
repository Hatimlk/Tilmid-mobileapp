import {
  Announcement,
  OrientationQuestion,
  PastPaperItem,
  QcmQuestion,
  ScholarshipItem,
  School,
  TilmidPack,
} from '../types/tilmid';
import schoolsRaw from './schools.seed.json';

export const SEED_SCHOOLS: School[] = schoolsRaw as School[];

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    titleFr: 'Campagne de pré-orientation post-bac : préparez vos dossiers en avance',
    titleAr: 'حملة التوجيه الأولي لما بعد البكالوريا: جهز ملفاتك مبكراً',
    bodyFr:
      "Exemple d'annonce : Rassemblez dès maintenant votre CIN scannée, vos relevés de notes du régional et votre code Massar pour l'ouverture prochaine de Cursus Sup et Tawjihi.",
    bodyAr:
      'إعلان تجريبي: قم بتجهيز البطاقة الوطنية، كشوف نقط الجهوي ورمز مسار قبل افتتاح منصتي Cursus Sup و Tawjihi.',
    category: 'info',
    officialSource: 'https://www.cursussup.gov.ma (à vérifier)',
    publishedAt: '2026-12-08',
    isExample: true,
  },
  {
    id: 'ann-2',
    titleFr: 'Concours Médecine & Pharmacie (FMP/FMD) — Rappel des épreuves',
    titleAr: 'مباراة الطب والصيدلة (FMP/FMD) — تذكير بالمواد',
    bodyFr:
      "Exemple d'information : Le concours porte traditionnellement sur 4 QCM (SVT, Physique, Chimie, Maths). Vérifiez la note ministérielle officielle dès sa publication.",
    bodyAr:
      'معلومة تجريبية: تشمل المباراة عادة 4 اختبارات QCM في علوم الحياة والأرض، الفيزياء، الكيمياء والرياضيات. يرجى مراجعة المذكرة الوزارية الرسمية فور صدورها.',
    category: 'seuil',
    schoolId: 'fmp',
    officialSource: 'https://www.cursussup.gov.ma (à vérifier)',
    publishedAt: '2026-12-05',
    isExample: true,
  },
  {
    id: 'ann-3',
    titleFr: 'Bourses de mérite UM6P & Al Akhawayn : sessions anticipées',
    titleAr: 'منح التفوق بجامعة محمد السادس وجامعة الأخوين: دورات مبكرة',
    bodyFr:
      'Exemple : Les dépôts anticipés pour les bourses sociales et de mérite ouvrent souvent dès le mois de février. Préparez vos justificatifs tôt.',
    bodyAr:
      'مثال: تفتح طلبات منح الاستحقاق والدعم الاجتماعي غالباً منذ شهر فبراير. احرص على تحضير الوثائق مبكراً.',
    category: 'ouverture',
    schoolId: 'um6p',
    officialSource: 'https://www.um6p.ma (à vérifier)',
    publishedAt: '2026-12-02',
    isExample: true,
  },
];

export const ORIENTATION_QUESTIONS: OrientationQuestion[] = [
  {
    id: 'q1',
    questionFr: 'Quelle activité te motive le plus au quotidien ?',
    questionAr: 'ما النشاط الذي يحمسك أكثر في حياتك اليومية؟',
    options: [
      { value: 'heal', labelFr: 'Soigner et comprendre le corps humain', labelAr: 'العلاج وفهم جسم الإنسان', domainWeights: { medecine: 3, paramedical: 3 } },
      { value: 'build', labelFr: 'Concevoir des systèmes, machines ou logiciels', labelAr: 'تصميم الأنظمة والآلات أو البرمجيات', domainWeights: { ingenierie: 3, informatique: 3, technologie: 2 } },
      { value: 'lead', labelFr: 'Gérer des projets, convaincre et entreprendre', labelAr: 'تسيير المشاريع وريادة الأعمال', domainWeights: { commerce: 3 } },
      { value: 'design', labelFr: 'Dessiner des espaces et imaginer des bâtiments', labelAr: 'رسم وتصميم الفضاءات والمباني', domainWeights: { architecture: 3 } },
    ],
  },
  {
    id: 'q2',
    questionFr: 'Quelle matière préfères-tu travailler ?',
    questionAr: 'ما المادة الدراسية المفضلة لديك؟',
    options: [
      { value: 'maths', labelFr: 'Mathématiques & Logique abstraite', labelAr: 'الرياضيات والمنطق', domainWeights: { ingenierie: 3, informatique: 2, commerce: 1 } },
      { value: 'svt_chem', labelFr: 'SVT, Biologie & Chimie', labelAr: 'علوم الحياة والأرض والكيمياء', domainWeights: { medecine: 3, paramedical: 2, agronomie: 3 } },
      { value: 'eco_lang', labelFr: 'Économie, Comptabilité & Langues', labelAr: 'الاقتصاد والمحاسبة واللغات', domainWeights: { commerce: 3, enseignement: 2 } },
      { value: 'tech_art', labelFr: 'Sciences de l’ingénieur / Dessin / Physique', labelAr: 'العلوم الهندسية أو الرسم أو الفيزياء', domainWeights: { technologie: 2, architecture: 2, ingenierie: 2 } },
    ],
  },
  {
    id: 'q3',
    questionFr: 'Comment préfères-tu apprendre ?',
    questionAr: 'كيف تفضل أن تتعلم؟',
    options: [
      { value: 'theory', labelFr: 'Par des cours rigoureux et de la théorie approfondie', labelAr: 'عبر الدروس النظرية المعمقة', domainWeights: { ingenierie: 2, medecine: 2 } },
      { value: 'practice', labelFr: 'Par des projets pratiques, stages et ateliers', labelAr: 'عبر المشاريع التطبيقية والتداريب', domainWeights: { technologie: 3, informatique: 2, paramedical: 2 } },
      { value: 'field', labelFr: 'Sur le terrain, en équipe et dans l’action', labelAr: 'في الميدان والعمل الجماعي', domainWeights: { militaire: 3, agronomie: 2, commerce: 1 } },
      { value: 'creative', labelFr: 'En créant des maquettes, visuels ou concepts', labelAr: 'عبر الإبداع والمجسمات والأفكار', domainWeights: { architecture: 3, enseignement: 1 } },
    ],
  },
  {
    id: 'q4',
    questionFr: 'Quelle durée d’études es-tu prêt(e) à suivre après le bac ?',
    questionAr: 'ما مدة الدراسة التي تناسبك بعد البكالوريا؟',
    options: [
      { value: 'short', labelFr: '2 à 3 ans pour entrer vite sur le marché (DUT, Licence)', labelAr: 'سنتان إلى 3 سنوات للاندماج السريع', domainWeights: { technologie: 3, paramedical: 2, enseignement: 2 } },
      { value: 'five', labelFr: '5 ans (Cycle Ingénieur, Master, Grande École)', labelAr: '5 سنوات (سلك المهندسين أو الماستر)', domainWeights: { ingenierie: 3, commerce: 3, informatique: 2, agronomie: 2 } },
      { value: 'long', labelFr: '6 ans et plus (Médecine, Architecture)', labelAr: '6 سنوات فأكثر (الطب، الهندسة المعمارية)', domainWeights: { medecine: 3, architecture: 3 } },
      { value: 'military', labelFr: 'Formation militaire encadrée avec carrière garantie', labelAr: 'تكوين عسكري مؤطر بمسار مهني مضمون', domainWeights: { militaire: 3 } },
    ],
  },
  {
    id: 'q5',
    questionFr: 'Quel environnement professionnel t’attire le plus ?',
    questionAr: 'ما بيئة العمل التي تجذبك أكثر؟',
    options: [
      { value: 'hospital', labelFr: 'Hôpital, clinique ou laboratoire de santé', labelAr: 'مستشفى، عيادة أو مختبر طبي', domainWeights: { medecine: 3, paramedical: 3 } },
      { value: 'tech_office', labelFr: 'Start-up tech, entreprise internationale ou cabinet de conseil', labelAr: 'شركة تكنولوجيا أو مكتب استشارات', domainWeights: { informatique: 3, commerce: 2 } },
      { value: 'industry', labelFr: 'Usine moderne, chantier ou bureau d’études', labelAr: 'مصنع حديث، ورش أو مكتب دراسات', domainWeights: { ingenierie: 2, technologie: 2, architecture: 2 } },
      { value: 'public_service', labelFr: 'Service public, défense ou enseignement', labelAr: 'الخدمة العمومية، الدفاع أو التعليم', domainWeights: { militaire: 2, enseignement: 3 } },
    ],
  },
  {
    id: 'q6',
    questionFr: 'Comment réagis-tu face à la pression d’un concours sélectif ?',
    questionAr: 'كيف تتعامل مع ضغط المباريات الانتقائية؟',
    options: [
      { value: 'thrive', labelFr: 'J’aime les défis intenses et la compétition (CPGE, Médecine)', labelAr: 'أحب التحدي القوي والمنافسة', domainWeights: { ingenierie: 3, medecine: 2, militaire: 2 } },
      { value: 'steady', labelFr: 'Je préfère un contrôle continu et une progression régulière', labelAr: 'أفضل المراقبة المستمرة والتدرج', domainWeights: { technologie: 2, commerce: 2, enseignement: 2 } },
      { value: 'creative_eval', labelFr: 'Je brille davantage à l’oral et sur portfolio / projets', labelAr: 'أتفوق في الشفوي والمشاريع', domainWeights: { architecture: 2, commerce: 2 } },
    ],
  },
  {
    id: 'q7',
    questionFr: 'Quelle est ton aisance avec l’outil informatique et le code ?',
    questionAr: 'ما مدى راحتك مع المعلوميات والبرمجة؟',
    options: [
      { value: 'love_code', labelFr: 'Passionné(e) : je veux coder, créer des apps ou de l’IA', labelAr: 'شغوف بالبرمجة والذكاء الاصطناعي', domainWeights: { informatique: 4, ingenierie: 2 } },
      { value: 'user', labelFr: 'À l’aise comme outil de travail quotidien', labelAr: 'متمكن كأداة عمل يومية', domainWeights: { commerce: 2, technologie: 1 } },
      { value: 'less', labelFr: 'Je préfère le contact humain, le soin ou la nature', labelAr: 'أفضل التواصل الإنساني أو المجال الصحي/الطبيعي', domainWeights: { medecine: 2, paramedical: 2, agronomie: 2, enseignement: 2 } },
    ],
  },
  {
    id: 'q8',
    questionFr: 'As-tu une bonne condition physique et le goût de la discipline ?',
    questionAr: 'هل تتمتع بلياقة بدنية جيدة وحب للانضباط؟',
    options: [
      { value: 'yes_very', labelFr: 'Oui, la rigueur et le sport font partie de mon équilibre', labelAr: 'نعم، الانضباط والرياضة جزء من حياتي', domainWeights: { militaire: 4 } },
      { value: 'moderate', labelFr: 'Normale, sans attrait particulier pour la vie militaire', labelAr: 'عادية، دون رغبة في المسار العسكري', domainWeights: { ingenierie: 1, commerce: 1 } },
    ],
  },
  {
    id: 'q9',
    questionFr: 'Quel rapport as-tu avec les langues étrangères (Français / Anglais) ?',
    questionAr: 'ما مستواك ورغبتك في اللغات الأجنبية؟',
    options: [
      { value: 'strong_en', labelFr: 'Très à l’aise en anglais et français, envie d’international', labelAr: 'متمكن في الإنجليزية والفرنسية وأطمح للدولي', domainWeights: { commerce: 3, informatique: 2 } },
      { value: 'good_fr', labelFr: 'Bon niveau en français scientifique', labelAr: 'مستوى جيد في الفرنسية العلمية', domainWeights: { medecine: 2, ingenierie: 2 } },
      { value: 'ar_fr', labelFr: 'Je préfère un équilibre arabe / français', labelAr: 'أفضل التوازن بين العربية والفرنسية', domainWeights: { enseignement: 3, paramedical: 1 } },
    ],
  },
  {
    id: 'q10',
    questionFr: 'Es-tu prêt(e) à changer de ville (internat ou cité universitaire) ?',
    questionAr: 'هل أنت مستعد للانتقال إلى مدينة أخرى للدراسة؟',
    options: [
      { value: 'any_city', labelFr: 'Oui, partout au Maroc pour la meilleure école', labelAr: 'نعم، في أي مدينة مغربية للمدرسة الأنسب', domainWeights: { ingenierie: 2, militaire: 2, architecture: 2 } },
      { value: 'region', labelFr: 'De préférence dans ma région ou les grandes villes proches', labelAr: 'أفضل جهتي أو المدن القريبة', domainWeights: { technologie: 2, paramedical: 2, commerce: 1 } },
    ],
  },
  {
    id: 'q11',
    questionFr: 'Qu’est-ce qui compte le plus dans ton futur métier ?',
    questionAr: 'ما أهم شيء تبحث عنه في مهنتك المستقبلية؟',
    options: [
      { value: 'impact', labelFr: 'Aider directement les gens et sauver des vies', labelAr: 'مساعدة الناس وإنقاذ الأرواح', domainWeights: { medecine: 3, paramedical: 3, enseignement: 2 } },
      { value: 'salary', labelFr: 'Évolution rapide, responsabilités et hauts revenus', labelAr: 'تطور مهني سريع ودخل مرتفع', domainWeights: { commerce: 3, ingenierie: 2, informatique: 2 } },
      { value: 'stability', labelFr: 'Stabilité de l’emploi dans le secteur public', labelAr: 'الاستقرار الوظيفي في القطاع العام', domainWeights: { militaire: 3, enseignement: 3, paramedical: 2 } },
      { value: 'innovation', labelFr: 'Innover, créer ou lancer ma propre entreprise', labelAr: 'الابتكار وإنشاء مشروعي الخاص', domainWeights: { informatique: 2, architecture: 2, commerce: 2 } },
    ],
  },
  {
    id: 'q12',
    questionFr: 'La nature, l’agriculture durable et l’environnement t’intéressent-ils ?',
    questionAr: 'هل تهمك الفلاحة المستدامة والبيئة والطبيعة؟',
    options: [
      { value: 'yes_agro', labelFr: 'Oui beaucoup (agronomie, vétérinaire, eau, climat)', labelAr: 'نعم كثيراً (الفلاحة، البيطرة، البيئة)', domainWeights: { agronomie: 4 } },
      { value: 'no_agro', labelFr: 'Pas spécialement, je préfère le milieu urbain / tech / santé', labelAr: 'ليس بشكل خاص', domainWeights: { informatique: 1, commerce: 1 } },
    ],
  },
  {
    id: 'q13',
    questionFr: 'Comment te sens-tu face aux études très exigeantes en mémorisation ?',
    questionAr: 'كيف تتعامل مع الحفظ المكثف للمعلومات؟',
    options: [
      { value: 'good_mem', labelFr: 'Je mémorise bien les détails (anatomie, biologie, droit)', labelAr: 'أحفظ التفاصيل بسهولة', domainWeights: { medecine: 3, paramedical: 2 } },
      { value: 'logic_mem', labelFr: 'Je préfère comprendre et démontrer plutôt que mémoriser', labelAr: 'أفضل الفهم والبرهنة على الحفظ', domainWeights: { ingenierie: 3, informatique: 3 } },
    ],
  },
  {
    id: 'q14',
    questionFr: 'Aimes-tu transmettre ton savoir et expliquer aux autres ?',
    questionAr: 'هل تحب شرح الدروس وتقاسم المعرفة مع الآخرين؟',
    options: [
      { value: 'teach_yes', labelFr: 'Oui, on me dit souvent que j’explique très bien', labelAr: 'نعم، أستمتع بالتدريس والشرح', domainWeights: { enseignement: 4 } },
      { value: 'teach_no', labelFr: 'Je préfère produire, gérer ou soigner', labelAr: 'أفضل الإنتاج أو التسيير أو العلاج', domainWeights: { commerce: 1, ingenierie: 1 } },
    ],
  },
  {
    id: 'q15',
    questionFr: 'Quel type de concours te met le plus en confiance ?',
    questionAr: 'أي نوع من المباريات يمنحك ثقة أكبر؟',
    options: [
      { value: 'qcm_sci', labelFr: 'QCM scientifiques rapides (Maths/PC/SVT)', labelAr: 'أسئلة اختيار من متعدد علمية', domainWeights: { medecine: 2, ingenierie: 2 } },
      { value: 'tafem_logic', labelFr: 'Tests de logique, mémorisation et culture générale', labelAr: 'اختبارات المنطق والثقافة العامة', domainWeights: { commerce: 3 } },
      { value: 'dossier_only', labelFr: 'Sélection directe sur dossier (notes du bac)', labelAr: 'الانتقاء المباشر عبر نقط البكالوريا', domainWeights: { technologie: 2, informatique: 1 } },
    ],
  },
  {
    id: 'q16',
    questionFr: 'Quel budget annuel ta famille peut-elle envisager ?',
    questionAr: 'ما الميزانية السنوية الممكنة لعائلتك؟',
    options: [
      { value: 'public', labelFr: 'Public gratuit uniquement (ou bourse 100%)', labelAr: 'التعليم العمومي المجاني فقط (أو منحة كاملة)', domainWeights: { ingenierie: 1, medecine: 1, technologie: 1, paramedical: 1 } },
      { value: 'semi', labelFr: 'Public + semi-public avec bourse possible (UM6P, UIR)', labelAr: 'عمومي وشبه عمومي مع إمكانية منحة', domainWeights: { commerce: 1, ingenierie: 1 } },
      { value: 'private', labelFr: 'Écoles privées / internationales possibles', labelAr: 'المدارس الخاصة أو الدولية ممكنة', domainWeights: { commerce: 2, architecture: 1 } },
    ],
  },
  {
    id: 'q17',
    questionFr: 'Te vois-tu travailler avec des chiffres, budgets et marchés financiers ?',
    questionAr: 'هل ترى نفسك تعمل في الأرقام والميزانيات والأسواق المالية؟',
    options: [
      { value: 'yes_fin', labelFr: 'Oui, finance, audit, banque ou entrepreneuriat', labelAr: 'نعم، المالية والتدقيق والمقاولات', domainWeights: { commerce: 4 } },
      { value: 'no_fin', labelFr: 'Non, je préfère la science, le technique ou l’humain', labelAr: 'لا، أفضل العلوم أو التقنية أو الجانب الإنساني', domainWeights: { medecine: 1, ingenierie: 1, paramedical: 1 } },
    ],
  },
  {
    id: 'q18',
    questionFr: 'L’architecture, le patrimoine marocain et le design urbain t’inspirent-ils ?',
    questionAr: 'هل يلهمك المعمار والتصميم الحضري والتراث المغربي؟',
    options: [
      { value: 'arch_yes', labelFr: 'Oui, j’observe souvent les bâtiments et j’aime dessiner', labelAr: 'نعم، أحب الرسم وملاحظة التصاميم المعمارية', domainWeights: { architecture: 4 } },
      { value: 'arch_no', labelFr: 'Pas spécialement', labelAr: 'ليس كثيراً', domainWeights: { technologie: 1 } },
    ],
  },
  {
    id: 'q19',
    questionFr: 'As-tu un intérêt pour les métiers de l’industrie automobile, aéronautique ou mécanique ?',
    questionAr: 'هل تهتم بصناعة السيارات والطيران أو الميكانيك؟',
    options: [
      { value: 'ind_yes', labelFr: 'Oui, les machines et la haute technologie industrielle m’attirent', labelAr: 'نعم، الآلات والتكنولوجيا الصناعية تجذبني', domainWeights: { ingenierie: 3, technologie: 3 } },
      { value: 'ind_no', labelFr: 'Moins que le digital, la santé ou le commerce', labelAr: 'أقل من الرقمنة أو الصحة أو التجارة', domainWeights: { informatique: 1, medecine: 1 } },
    ],
  },
  {
    id: 'q20',
    questionFr: 'Comment imagines-tu ton quotidien dans 7 ans ?',
    questionAr: 'كيف تتخيل يومك المهني بعد 7 سنوات؟',
    options: [
      { value: 'doc', labelFr: 'En blouse blanche auprès des patients', labelAr: 'في المستشفى أو العيادة مع المرضى', domainWeights: { medecine: 3, paramedical: 2 } },
      { value: 'eng', labelFr: 'À piloter des projets technologiques ou d’infrastructure', labelAr: 'قيادة مشاريع تكنولوجية أو هندسية', domainWeights: { ingenierie: 3, informatique: 2 } },
      { value: 'biz', labelFr: 'À diriger une équipe commerciale ou financière', labelAr: 'قيادة فريق تجاري أو مالي', domainWeights: { commerce: 3 } },
      { value: 'arch_mil', labelFr: 'Sur un chantier d’architecture ou en uniforme d’officier', labelAr: 'في ورش معماري أو كضابط', domainWeights: { architecture: 2, militaire: 2 } },
    ],
  },
];

export const QCM_BANK: QcmQuestion[] = [
  {
    id: 'qcm-med-1',
    category: 'medecine',
    questionFr: 'En génétique humaine, lors de la méiose, la séparation des chromosomes homologues se produit durant :',
    questionAr: 'في الوراثة البشرية، يحدث انفصال الصبغيات المتماثلة خلال الانقسام الاختزالي في:',
    optionsFr: ['La métaphase I', "L'anaphase I", "L'anaphase II", 'La télophase II'],
    optionsAr: ['الطور الاستوائي I', 'الطور الانفصالي I', 'الطور الانفصالي II', 'الطور النهائي II'],
    correctIndex: 1,
    explanationFr: "L'anaphase I (division réductionnelle) sépare les chromosomes homologues, alors que l'anaphase II sépare les chromatides sœurs.",
    explanationAr: 'الطور الانفصالي I يفصل الصبغيات المتماثلة، بينما الطور الانفصالي II يفصل الصبيغيات الأخوات.',
  },
  {
    id: 'qcm-med-2',
    category: 'medecine',
    questionFr: 'Le pH d’une solution aqueuse d’acide fort HCl de concentration 10⁻³ mol/L à 25°C vaut :',
    questionAr: 'قيمة pH لمحلول مائي لحمض قوي HCl تركيزه 10⁻³ mol/L عند 25°C هي:',
    optionsFr: ['1', '2', '3', '11'],
    optionsAr: ['1', '2', '3', '11'],
    correctIndex: 2,
    explanationFr: 'Pour un monoacide fort totalement dissocié, pH = -log([H₃O⁺]) = -log(10⁻³) = 3.',
    explanationAr: 'بالنسبة لحمض قوي أحادي، pH = -log(10⁻³) = 3.',
  },
  {
    id: 'qcm-med-3',
    category: 'medecine',
    questionFr: 'Quelle hormone pancréatique provoque une diminution de la glycémie ?',
    questionAr: 'أي هرمون بنكرياسي يؤدي إلى خفض نسبة السكر في الدم؟',
    optionsFr: ['Le glucagon', "L'insuline", "L'adrénaline", 'Le cortisol'],
    optionsAr: ['الغلوكاغون', 'الأنسولين', 'الأدرينالين', 'الكورتيزول'],
    correctIndex: 1,
    explanationFr: "L'insuline sécrétée par les cellules bêta des îlots de Langerhans est l'hormone hypoglycémiante.",
    explanationAr: 'الأنسولين الذي تفرزه خلايا بيتا هو الهرمون المخفض لتحلون الدم.',
  },
  {
    id: 'qcm-ing-1',
    category: 'ingenierie',
    questionFr: 'Soit z = 1 + i√3. Quel est le module et un argument de z ?',
    questionAr: 'ليكن z = 1 + i√3. ما معيار وعمدة العدد العقدي z؟',
    optionsFr: ['|z|=2, arg=π/6', '|z|=2, arg=π/3', '|z|=4, arg=π/3', '|z|=√2, arg=π/4'],
    optionsAr: ['|z|=2, arg=π/6', '|z|=2, arg=π/3', '|z|=4, arg=π/3', '|z|=√2, arg=π/4'],
    correctIndex: 1,
    explanationFr: '|z| = √(1² + (√3)²) = 2, cos θ = 1/2 et sin θ = √3/2 donc θ = π/3.',
    explanationAr: '|z| = √(1 + 3) = 2، و cos θ = 1/2 و sin θ = √3/2 إذن العمدة هي π/3.',
  },
  {
    id: 'qcm-ing-2',
    category: 'ingenierie',
    questionFr: 'La constante de temps τ d’un dipôle RC en série est donnée par :',
    questionAr: 'ثابتة الزمن τ لثنائي القطب RC على التوالي تساوي:',
    optionsFr: ['τ = R / C', 'τ = R × C', 'τ = C / R', 'τ = √(RC)'],
    optionsAr: ['τ = R / C', 'τ = R × C', 'τ = C / R', 'τ = √(RC)'],
    correctIndex: 1,
    explanationFr: 'Par analyse dimensionnelle, [R]·[C] = (U/I)·(Q/U) = (I·t)/I = t, donc τ = R·C.',
    explanationAr: 'ثابتة الزمن في الدارة RC هي جداء المقاومة في السعة: τ = R × C.',
  },
  {
    id: 'qcm-ing-3',
    category: 'ingenierie',
    questionFr: 'Quelle est la limite quand x → 0 de (e^(2x) - 1) / x ?',
    questionAr: 'ما هي نهاية (e^(2x) - 1) / x عندما يؤول x إلى 0؟',
    optionsFr: ['0', '1', '2', '+∞'],
    optionsAr: ['0', '1', '2', '+∞'],
    correctIndex: 2,
    explanationFr: 'En posant u = 2x, on obtient 2 × (e^u - 1)/u → 2 × 1 = 2.',
    explanationAr: 'بوضع u = 2x نحصل على 2 × (e^u - 1)/u وتؤول النهاية إلى 2.',
  },
  {
    id: 'qcm-com-1',
    category: 'commerce',
    questionFr: 'TAFEM Logique : Complétez la suite numérique : 3, 6, 12, 24, 48, ...',
    questionAr: 'منطق TAFEM: أكمل المتتالية العددية: 3, 6, 12, 24, 48, ...',
    optionsFr: ['72', '84', '96', '108'],
    optionsAr: ['72', '84', '96', '108'],
    correctIndex: 2,
    explanationFr: 'Chaque terme est multiplié par 2 : 48 × 2 = 96.',
    explanationAr: 'كل حد يضرب في 2، إذن 48 × 2 = 96.',
  },
  {
    id: 'qcm-com-2',
    category: 'commerce',
    questionFr: 'Si un produit augmente de 20% puis baisse de 20%, son prix final par rapport au prix initial :',
    questionAr: 'إذا ارتفع ثمن منتج بـ 20% ثم انخفض بـ 20%، فإن ثمنه النهائي مقارنة بالثمن الأصلي:',
    optionsFr: ['Reste identique', 'Baisse de 4%', 'Augmente de 4%', 'Baisse de 2%'],
    optionsAr: ['يبقى كما هو', 'ينخفض بـ 4%', 'يرتفع بـ 4%', 'ينخفض بـ 2%'],
    correctIndex: 1,
    explanationFr: '1 × 1,20 × 0,80 = 0,96, soit une baisse nette de 4%.',
    explanationAr: '1 × 1.20 × 0.80 = 0.96، أي انخفاض بنسبة 4%.',
  },
  {
    id: 'qcm-arch-1',
    category: 'architecture',
    questionFr: 'Quel monument marocain célèbre est un chef-d’œuvre de l’architecture almohade du XIIe siècle ?',
    questionAr: 'أي معلمة مغربية شهيرة تعد تحفة من العمارة الموحدية في القرن الثاني عشر؟',
    optionsFr: ['La Koutoubia de Marrakech', 'La Mosquée Hassan II', 'Volubilis', 'Le Palais Bahia'],
    optionsAr: ['جامع الكتبية بمراكش', 'مسجد الحسن الثاني', 'وليلي', 'قصر الباهية'],
    correctIndex: 0,
    explanationFr: 'La Koutoubia de Marrakech (achevé sous Yaqub al-Mansur) est emblématique de l’art almohade, tout comme la Tour Hassan et la Giralda.',
    explanationAr: 'جامع الكتبية بمراكش من أبرز معالم العمارة الموحدية إلى جانب صومعة حسان.',
  },
  {
    id: 'qcm-arch-2',
    category: 'architecture',
    questionFr: 'Sur un plan architectural à l’échelle 1:100, une longueur réelle de 8 mètres mesure sur papier :',
    questionAr: 'في تصميم معماري بسلم 1:100، طول حقيقي قدره 8 أمتار يساوي على الورق:',
    optionsFr: ['0,8 cm', '8 cm', '80 cm', '4 cm'],
    optionsAr: ['0.8 سم', '8 سم', '80 سم', '4 سم'],
    correctIndex: 1,
    explanationFr: '8 m = 800 cm. À l’échelle 1:100, 800 / 100 = 8 cm.',
    explanationAr: '8 أمتار = 800 سم. بقسمتها على 100 نحصل على 8 سم.',
  },
];

export const PAST_PAPERS: PastPaperItem[] = [
  {
    id: 'pp-med',
    concours: 'Médecine (FMP / FMD)',
    titleFr: 'Annales Médecine & Pharmacie — Sujets types & corrigés',
    titleAr: 'نماذج مباريات الطب والصيدلة — مواضيع وتصحيح مفصل',
    year: '2022–2025 (Exemples)',
    subjects: 'SVT · Physique · Chimie · Maths',
    summaryContent: `TILMID — DOSSIER DE RÉVISION CONCOURS MÉDECINE & PHARMACIE (FMP / FMD)
(Exemples de révision — vérifiez la note ministérielle officielle de l'année en cours)

1. STRUCTURE HABITUELLE DU CONCOURS
- 4 épreuves QCM : SVT, Physique, Chimie, Mathématiques (sans calculatrice).
- Gestion du temps : ~2 minutes par question. Commence toujours par les questions directes.
- Attention aux points négatifs éventuels selon l'année : ne coche au hasard que si le barème l'indique.

2. POINTS CLÉS À MAÎTRISER
- SVT : Cycle de Krebs & phosphorylation oxydative, brassage chromosomique (méiose), lois de Mendel, réponse immunitaire spécifique (LT4 / LB).
- Chimie : pH = -log([H3O+]), Ka/pKa et domaines de prédominance, titrage acido-basique, constante d'équilibre Qr,eq = K, piles électrochimiques.
- Physique : Célérité des ondes v = λ·N, décroissance radioactive N(t) = N0·e^(-λt), constante de temps τ = R·C, énergie mécanique.
- Maths : Suites géométriques/arithmétiques, dérivées & primitives usuelles, probabilités conditionnelles, forme exponentielle des complexes.

3. EXERCICES TYPES CORRIGÉS (HORS-LIGNE)
[Exercice 1 — Chimie]
Une solution d'acide éthanoïque (CH3COOH, pKa = 4,8) a un pH égal à 4,8 à 25°C. Quelle espèce prédomine ?
→ Réponse : Aucune des deux ne prédomine : à pH = pKa, [CH3COOH] = [CH3COO⁻].

[Exercice 2 — Physique]
Un noyau radioactif a une demi-vie t1/2 = 8 jours. Au bout de 24 jours, quelle fraction de noyaux reste-t-il ?
→ Réponse : 24 jours = 3 × t1/2. Fraction restante = (1/2)^3 = 1/8 = 12,5 %.

[Exercice 3 — Maths]
Calculer lim (x→0) [ln(1 + 3x) / x].
→ Réponse : On pose u = 3x → 3 × [ln(1 + u)/u] → 3 × 1 = 3.`,
    summaryContentAr: `TILMID — ملف المراجعة لمباراة الطب والصيدلة (FMP / FMD)
(أمثلة للمراجعة — تأكد من المذكرة الوزارية الرسمية للسنة الجارية)

1. الهيكلة المعتادة للمباراة
- 4 اختبارات QCM: علوم الحياة والأرض، الفيزياء، الكيمياء، الرياضيات (بدون آلة حاسبة).
- تدبير الوقت: حوالي دقيقتين لكل سؤال. ابدأ بالأسئلة المباشرة وتجنب التوقف الطويل.

2. المحاور الأساسية للمراجعة
- علوم الحياة والأرض: التنفس الخلوي والتخمر، الانقسام الاختزالي والقوانين الإحصائية، علم المناعة.
- الكيمياء: حساب pH، ثوابت الحمضية pKa، المعايرة حمض-قاعدة، الأعمدة وتطور المجموعات الكيميائية.
- الفيزياء: الموجات الميكانيكية والضوئية، التناقص الإشعاعي، ثنائيات القطب RC و RL و RLC، قوانين نيوتن.
- الرياضيات: المتتاليات، الدوال اللوغاريتمية والأسية، الأعداد العقدية، الاحتمالات.

3. تمارين نموذجية مع التصحيح
[تمرين 1 — الكيمياء]
محلول لحمض الإيثانويك (pKa = 4.8) قيست قيمة pH له فوجدت 4.8. ما النوع الكيميائي المهيمن؟
← الجواب: عند pH = pKa يكون تركيز الحمض مساوياً لتركيز القاعدة المرافقة.

[تمرين 2 — الفيزياء]
عمر النصف لعنصر مشع هو 8 أيام. ما النسبة المتبقية بعد 24 يوماً؟
← الجواب: 24 يوماً تساوي 3 مرات عمر النصف، إذن النسبة المتبقية هي (1/2)^3 = 1/8 = 12.5%.`,
  },
  {
    id: 'pp-ensa',
    concours: 'ENSA / ENSAM',
    titleFr: 'Sujets types ENSA & ENSAM — Maths & Physique',
    titleAr: 'نماذج مباريات ENSA و ENSAM — الرياضيات والفيزياء',
    year: '2021–2025 (Exemples)',
    subjects: 'Mathématiques · Physique-Chimie',
    summaryContent: `TILMID — DOSSIER DE RÉVISION CONCOURS ENSA & ENSAM
(Exemples de révision — vérifiez les modalités annuelles sur cursussup.gov.ma / ensam)

1. STRATÉGIE D'ÉPREUVE (SANS CALCULATRICE)
- Maîtriser les valeurs remarquables (sin/cos de π/6, π/4, π/3 ; ln(2) ≈ 0,69 ; e ≈ 2,72 ; √2 ≈ 1,414).
- Vérifier systématiquement l'homogénéité (analyse dimensionnelle) en Physique pour éliminer 2 à 3 mauvaises réponses instantanément.

2. CHAPITRES À FORT RENDEMENT
- Maths : Limites par équivalents et développements limités simples, intégration par parties, géométrie des complexes (rotations/similitudes), dénombrement.
- Physique : Lois de Kepler (T² / a³ = constante), oscillateur harmonique T0 = 2π√(m/k), circuits RLC en régime forcé et résonance.

3. EXERCICES TYPES CORRIGÉS (HORS-LIGNE)
[Exercice 1 — Maths]
Soit I = ∫(de 0 à 1) x·e^x dx. Quelle est la valeur de I ?
→ Réponse : Par intégration par parties (u=x, v'=e^x) : [x·e^x]₀¹ - ∫₀¹ e^x dx = e - (e - 1) = 1.

[Exercice 2 — Maths Complexes]
Résoudre dans C : |z - 2i| = |z + 4|. Quel est l'ensemble des points M(z) ?
→ Réponse : C'est la médiatrice du segment [AB] avec A(0;2) et B(-4;0).

[Exercice 3 — Physique]
Un condensateur C = 10 µF chargé sous U = 12 V est branché à une bobine L = 10 mH (résistance nulle). Calculer la période propre T0.
→ Réponse : L·C = 10⁻² × 10⁻⁵ = 10⁻⁷ s². En prenant √10 ≈ π : T0 = 2π√(10⁻⁷) = 2π × 10⁻⁴ × √10 ≈ 2π² × 10⁻⁴ ≈ 2×10⁻³ s = 2 ms.`,
    summaryContentAr: `TILMID — ملف المراجعة لمباراة ENSA و ENSAM
(أمثلة للمراجعة — تأكد من المذكرة الرسمية للمباراة)

1. استراتيجية الإجابة بدون آلة حاسبة
- إتقان القيم المرجعية (ln 2 ≈ 0.69، e ≈ 2.72، √2 ≈ 1.41).
- استعمال معادلة الأبعاد في الفيزياء لإقصاء الأجوبة الخاطئة بسرعة.

2. المحاور الأكثر تكراراً
- الرياضيات: النهايات، المكاملة بالأجزاء، الأعداد العقدية والتحويلات الهندسية، المعادلات التفاضلية.
- الفيزياء: قوانين كيبلر، المتذبذب الميكانيكي، الدارة RLC والرنين الكهربائي.

3. تمارين نموذجية مع التصحيح
[تمرين 1 — الرياضيات]
احسب التكامل I = ∫(من 0 إلى 1) x·e^x dx.
← الجواب: باستعمال المكاملة بالأجزاء نجد [x·e^x]₀¹ - [e^x]₀¹ = e - (e - 1) = 1.

[تمرين 2 — الفيزياء]
مكثف سعته C = 10 µF ووشيعة معامل تحريضها L = 10 mH. احسب الدور الخاص T0.
← الجواب: T0 = 2π√(LC) ≈ 2 ms.`,
  },
  {
    id: 'pp-tafem',
    concours: 'ENCG (TAFEM)',
    titleFr: 'Entraînement TAFEM — Logique, Problèmes & Culture Générale',
    titleAr: 'التدريب على مباراة TAFEM — الذاكرة والمنطق والثقافة العامة',
    year: '2022–2025 (Exemples)',
    subjects: 'Mémorisation · Problèmes · Culture Générale · Langues',
    summaryContent: `TILMID — DOSSIER DE RÉVISION TAFEM (ENCG)
(Exemples de révision — vérifiez les consignes officielles de l'année en cours)

1. LES 4 SOUS-TESTS DU TAFEM
- Sous-test 1 (Mémorisation) : Lecture chronométrée de fiches/textes suivie de questions précises sur les chiffres, noms, dates et lieux.
- Sous-test 2 (Résolution de problèmes) : Pourcentages, vitesse/distance, proportions, suites logiques, équations simples.
- Sous-test 3 (Culture générale) : Institutions marocaines, grands chantiers économiques, géographie, actualité économique nationale et internationale.
- Sous-test 4 (Langues) : Grammaire fine, orthographe, synonymes, compréhension en français (et notions d'anglais).

2. EXERCICES TYPES CORRIGÉS (HORS-LIGNE)
[Problème 1 — Vitesse moyenne]
Une voiture parcourt 120 km à 60 km/h puis revient par le même trajet à 40 km/h. Quelle est la vitesse moyenne sur l'aller-retour ?
→ Réponse : Temps aller = 2 h, temps retour = 3 h. Distance totale = 240 km en 5 h → Vitesse moyenne = 240 / 5 = 48 km/h (piège classique : ce n'est pas 50 km/h !).

[Problème 2 — Pourcentages]
Après une remise de 25 %, un ordinateur coûte 4 500 MAD. Quel était son prix initial ?
→ Réponse : 0,75 × P = 4 500 → P = 4 500 / 0,75 = 6 000 MAD.

[Culture générale]
Quelle institution marocaine a pour mission principale la politique monétaire et la stabilité des prix ?
→ Réponse : Bank Al-Maghrib (Banque centrale du Maroc).`,
    summaryContentAr: `TILMID — ملف المراجعة لمباراة TAFEM (مدارس ENCG)
(أمثلة للمراجعة — تأكد من التوجيهات الرسمية للمباراة)

1. الاختبارات الأربعة لمباراة TAFEM
- الذاكرة: قراءة نصوص في وقت محدد ثم الإجابة عن تفاصيل دقيقة (أرقام، تواريخ، أسماء).
- حل المسائل والمنطق: النسب المئوية، السرعة المتوسطة، التناسبية، المتتاليات المنطقية.
- الثقافة العامة: الاقتصاد المغربي والدولي، المؤسسات الوطنية، المشاريع الكبرى.
- اللغات: القواعد، المفردات، وفهم النصوص بالفرنسية والإنجليزية.

2. تمارين نموذجية مع التصحيح
[مسألة 1]
قطعت سيارة مسافة 120 كم ذهاباً بسرعة 60 كم/س ثم عادت بنفس المسافة بسرعة 40 كم/س. ما السرعة المتوسطة؟
← الجواب: مدة الذهاب ساعتان، ومدة الإياب 3 ساعات. المجموع 240 كم في 5 ساعات = 48 كم/س.

[مسألة 2]
بعد تخفيض 25% أصبح ثمن حاسوب 4500 درهم. ما ثمنه الأصلي؟
← الجواب: 4500 ÷ 0.75 = 6000 درهم.`,
  },
  {
    id: 'pp-ena',
    concours: 'Architecture (ENA)',
    titleFr: 'Guide Concours ENA — QCM, Expression Plastique & Oral',
    titleAr: 'دليل مباراة الهندسة المعمارية ENA — الكتابي والرسم والشفوي',
    year: '2022–2025 (Exemples)',
    subjects: 'Culture générale · Dessin · Entretien',
    summaryContent: `TILMID — DOSSIER DE RÉVISION CONCOURS ARCHITECTURE (ENA)
(Exemples de révision — vérifiez la note officielle de l'ENA pour la session en cours)

1. ÉPREUVE ÉCRITE (QCM & EXPRESSION PLASTIQUE)
- QCM : Histoire de l'architecture (almohade, mérinide, art moderne), échelles, calculs d'aires/volumes, géométrie spatiale, culture générale Maroc.
- Expression plastique / Dessin : Sujet d'imagination ou d'observation sur feuille A3 (crayon graphite, parfois couleur selon consigne). Maîtriser la perspective à 1 et 2 points de fuite, les ombres portées et la mise en page.

2. ENTRETIEN ORAL
- Préparer une présentation claire (1 min) de ton parcours et de ta motivation pour l'architecture.
- Savoir analyser un édifice marocain que tu apprécies (ex. Mosquée Hassan II, Médina de Fès, Gare Rabat-Agdal, Bibliothèque Nationale) : matériaux, lumière, intégration urbaine.

3. EXERCICES TYPES CORRIGÉS (HORS-LIGNE)
[Exercice 1 — Échelle & Surfaces]
Une salle rectangulaire mesure 6 cm × 4 cm sur un plan à l'échelle 1:200. Quelle est sa surface réelle en m² ?
→ Réponse : Dimensions réelles = (6 × 200 cm) × (4 × 200 cm) = 12 m × 8 m = 96 m².

[Exercice 2 — Patrimoine architectural]
Citer 3 éléments caractéristiques de l'architecture traditionnelle marocaine.
→ Réponse : Le patio central (riad/cour intérieure), les arcades en fer à cheval ou outrepassées, le zellige géométrique et le bois de cèdre sculpté.`,
    summaryContentAr: `TILMID — دليل الاستعداد لمباراة الهندسة المعمارية ENA
(أمثلة للمراجعة — يرجى مراجعة الإعلان الرسمي للمباراة)

1. الاختبار الكتابي (QCM والرسم المعماري)
- أسئلة الاختيار من متعدد: تاريخ العمارة المغربية والعالمية، الهندسة الفضائية، حساب السلم والمساحات، الثقافة العامة.
- التعبير التشكيلي والرسم: إتقان المنظور بنقطة تلاشي واحدة ونقطتين، تدرج الظلال، وتناسق التكوين داخل الورقة.

2. المقابلة الشفوية
- تحضير تقديم واضح لدوافعك لاختيار الهندسة المعمارية.
- القدرة على تحليل معلمة معمارية مغربية (مثل محطة الرباط أكدال، مسجد الحسن الثاني، أو المدينة العتيقة لفاس).

3. تمرين تطبيقي مع التصحيح
[تمرين — السلم والمساحة]
قاعة مستطيلة أبعادها على التصميم بسلم 1:200 هي 6 سم × 4 سم. ما مساحتها الحقيقية؟
← الجواب: الأبعاد الحقيقية هي 12 متر × 8 أمتار = 96 متر مربع.`,
  },
];

export const SCHOLARSHIPS_LIST: ScholarshipItem[] = [
  {
    id: 'minhaty',
    category: 'minhaty',
    titleFr: 'Bourse nationale Minhaty (Enseignement Supérieur)',
    titleAr: 'منحة التعليم العالي (منحتي)',
    summaryFr: 'Aide financière publique versée aux étudiants marocains inscrits dans les établissements publics selon les critères sociaux du foyer.',
    summaryAr: 'مساعدة مالية عمومية للطلبة المسجلين بالمؤسسات العمومية حسب الوضعية الاجتماعية للأسرة.',
    eligibilityFr: ['Être de nationalité marocaine', 'Avoir obtenu le Baccalauréat de l’année en cours', 'Déposer la demande sur minhaty.ma (à vérifier)'],
    eligibilityAr: ['الجنسية المغربية', 'الحصول على شهادة البكالوريا للسنة الجارية', 'إيداع الطلب عبر منصة minhaty.ma (للمراجعة)'],
    officialUrl: 'https://www.minhaty.ma',
    amountOrBenefitFr: 'Versée en 3 tranches annuelles (montant selon échelon — à vérifier)',
    amountOrBenefitAr: 'تصرف على 3 دفعات سنوية (المبلغ حسب السلم — للمراجعة)',
  },
  {
    id: 'onousc',
    category: 'logement',
    titleFr: 'Cités Universitaires & Internats (ONOUSC)',
    titleAr: 'الأحياء الجامعية والداخليات (ONOUSC)',
    summaryFr: 'Hébergement universitaire public et restauration subventionnée à proximité des facultés, ENSA, ENCG et CPGE.',
    summaryAr: 'سكن جامعي عمومي وإطعام مدعم بالقرب من الكليات والمدارس العليا والأقسام التحضيرية.',
    eligibilityFr: ['Être inscrit dans un établissement public', 'Résider hors de la ville d’études', 'Critères sociaux et éloignement géographique'],
    eligibilityAr: ['التسجيل بمؤسسة عمومية', 'الإقامة خارج مدينة الدراسة', 'المعايير الاجتماعية والبعد الجغرافي'],
    officialUrl: 'https://www.onousc.ma',
    amountOrBenefitFr: 'Logement étudiant à tarif symbolique (à vérifier)',
    amountOrBenefitAr: 'سكن جامعي بسعر رمزي (للمراجعة)',
  },
  {
    id: 'excellence-um6p',
    category: 'excellence',
    titleFr: 'Bourses d’Excellence & Sociales (UM6P, Al Akhawayn, Fondations)',
    titleAr: 'منح التفوق والمنح الاجتماعية (UM6P، الأخوين، المؤسسات)',
    summaryFr: 'Couverture partielle ou totale (jusqu’à 100% des frais de scolarité et de vie) pour les bacheliers excellents ou méritants.',
    summaryAr: 'تغطية جزئية أو كلية (تصل إلى 100% من رسوم الدراسة والسكن) للتلاميذ المتفوقين.',
    eligibilityFr: ['Mention Très Bien / Excellent dossier scolaire', 'Demande séparée d’aide financière avec justificatifs des parents'],
    eligibilityAr: ['ميزة حسن جداً وملف دراسي متميز', 'تقديم طلب منفصل للمساعدة المالية مع الوثائق'],
    officialUrl: 'https://www.um6p.ma',
    amountOrBenefitFr: 'Jusqu’à 100% scolarité + logement selon dossier (à vérifier)',
    amountOrBenefitAr: 'تصل إلى 100% من الدراسة والسكن (للمراجعة)',
  },
  {
    id: 'campus-france',
    category: 'etranger',
    titleFr: 'Études à l’étranger (Campus France Maroc, Espagne, Allemagne)',
    titleAr: 'الدراسة بالخارج (Campus France، إسبانيا، ألمانيا)',
    summaryFr: 'Procédure « Études en France » pour les universités, IUT, CPGE et écoles d’ingénieurs dès l’automne de la 2e année Bac.',
    summaryAr: 'مسطرة التسجيل في الجامعات والمدارس العليا بالخارج انطلاقاً من خريف السنة الثانية باكالوريا.',
    eligibilityFr: ['Test de langue (TCF / DELF B2 ou IELTS)', 'Bulletins de 1re Bac et 2e Bac', 'Justificatif de capacité financière / bourse'],
    eligibilityAr: ['اختبار اللغة (TCF / DELF B2 أو IELTS)', 'كشوف نقط الأولى والثانية باك', 'إثبات القدرة المالية أو المنحة'],
    officialUrl: 'https://www.maroc.campusfrance.org',
    amountOrBenefitFr: 'Procédure officielle entre novembre et février (à vérifier)',
    amountOrBenefitAr: 'المسطرة الرسمية بين نونبر وفبراير (للمراجعة)',
  },
];

export const TILMID_PACKS: TilmidPack[] = [
  {
    id: 'informations',
    nameFr: 'Pack Informations',
    nameAr: 'عرض المعلومات',
    taglineFr: 'Pour ne rater aucune date ni aucun seuil officiel.',
    taglineAr: 'لعدم تفويت أي تاريخ أو عتبة انتقاء رسمية.',
    priceMad: 'Sur demande',
    targetStreamsFr: 'Toutes filières (1re & 2e Bac)',
    targetStreamsAr: 'جميع الشعب',
    featuresFr: [
      'Alertes WhatsApp et notifications prioritaires pour toutes les ouvertures',
      'Accès complet aux fiches seuils et calendriers vérifiés par notre équipe',
      'Webinaires mensuels d’orientation avec les conseillers TILMID',
    ],
    featuresAr: [
      'تنبيهات واتساب وإشعارات فورية عند فتح كل مباراة',
      'ولوج كامل لملفات العتبات والمواعيد المراجعة',
      'ندوات شهرية للتوجيه مع مستشاري TILMID',
    ],
  },
  {
    id: 'economie',
    nameFr: 'Pack Économie & Gestion',
    nameAr: 'عرض الاقتصاد والتدبير',
    taglineFr: 'Accompagnement complet pour ENCG, ISCAE, CPGE ECT, EST & FST.',
    taglineAr: 'مواكبة شاملة لمدارس التجارة والتسيير ENCG, ISCAE, CPGE ECT.',
    priceMad: 'Sur demande',
    targetStreamsFr: 'Bac Éco, GC, SM & PC visant le management',
    targetStreamsAr: 'شعب الاقتصاد والتدبير والعلوم',
    featuresFr: [
      'Bilan d’orientation personnalisé avec un conseiller dédié (+7 ans d’expérience)',
      'Gestion et vérification de toutes vos inscriptions (Cursus Sup, TAFEM, Tawjihi)',
      'Suivi des présélections, listes d’attente et inscription finale',
      'Coaching préparation TAFEM & entretien ISCAE',
    ],
    featuresAr: [
      'تشخيص وتوجيه شخصي مع مستشار مخصص',
      'التكفل بجميع التسجيلات في المنصات الرسمية ومراجعتها',
      'تتبع نتائج الانتقاء ولوائح الانتظار إلى التسجيل النهائي',
      'التحضير لمباراة TAFEM والمقابلة الشفوية',
    ],
  },
  {
    id: 'sciences',
    nameFr: 'Pack Sciences & Santé',
    nameAr: 'عرض العلوم والصحة',
    taglineFr: 'Le suivi intégral pour Médecine, ENSA, ENSAM, ENA, CPGE & Militaires.',
    taglineAr: 'مواكبة متكاملة للطب والهندسة والعمارة والأقسام التحضيرية.',
    priceMad: 'Sur demande',
    targetStreamsFr: 'Bac SM A/B, PC, SVT, STE/STM, Agro',
    targetStreamsAr: 'شعب العلوم الرياضية والفيزيائية وعلوم الحياة والأرض',
    recommended: true,
    featuresFr: [
      'Stratégie de vœux optimisée selon tes notes et tes seuils',
      'Inscriptions sur toutes les plateformes gérées avec l’équipe TILMID',
      'Suivi en temps réel dans ton espace « Mes candidatures »',
      'Préparation ciblée QCM Médecine, ENSA/ENSAM et ENA',
      'Accompagnement jusqu’à l’inscription administrative finale & bourse',
    ],
    featuresAr: [
      'استراتيجية اختيارات مضبوطة حسب نقطك وعتبات المدارس',
      'إنجاز ومراقبة التسجيلات في جميع المنصات مع فريق TILMID',
      'تتبع مباشر لملفاتك داخل التطبيق',
      'تحضير مركز لمباريات الطب، ENSA/ENSAM و ENA',
      'مواكبة مستمرة حتى التسجيل النهائي والمنحة',
    ],
  },
];
