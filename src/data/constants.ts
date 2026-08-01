import { AIModel, SuggestedPrompt } from "../types";
import abdlitefAvatarImg from "../assets/images/abdlitef_avatar_1785622717692.jpg";

export const ABDLITEF_AVATAR = abdlitefAvatarImg;

export const AI_MODELS: AIModel[] = [
  {
    id: "gemini-3.6-flash",
    name: "عبداللطيف السريع ⚡",
    description: "نموذج فائق السرعة للإجابات الفورية والأسئلة العامة والتلخيص",
    badge: "3.6 Flash",
    iconName: "Zap",
  },
  {
    id: "gemini-3.1-pro-preview",
    name: "عبداللطيف المفكر العملاق 🧠",
    description: "تفكير عميق، تحليل معادلات، كتابة أكواد معقدة وحل المشاكل الصعبة",
    badge: "3.1 Pro",
    iconName: "BrainCircuit",
  },
  {
    id: "gemini-3.1-flash-lite-image",
    name: "عبداللطيف الرسام 🎨",
    description: "توليد صور واقعية، ابتكار تصاميم وفنون رقمية بذكاء",
    badge: "3.1 Flash Image",
    iconName: "Palette",
  },
];

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    id: "1",
    title: "صياغة مقال احترافي",
    subtitle: "عن الذكاء الاصطناعي وتأثيره على المستقبل",
    category: "write",
    promptText: "اكتب لي مقالاً متكاملاً واحترافياً بلغة عربية رصينة عن أثر الذكاء الاصطناعي في تحسين جودة الحياة والتعليم للجيل الجديد.",
    icon: "PenTool",
  },
  {
    id: "2",
    title: "تطوير تطبيق React",
    subtitle: "كود متكامل لقائمة المهام مع التخزين",
    category: "code",
    promptText: "أريد كود React و TypeScript كامل وبسيط لتطبيق إدارة مهام بألوان جذابة وتصميم عالي الجودة مع توضيح شرح الأجزاء الرئيسية.",
    icon: "Code2",
  },
  {
    id: "3",
    title: "تحليل واستراتيجية عمل",
    subtitle: "خطط تسويق لمشروع ناشئ جديد",
    category: "think",
    promptText: "اعطني خطة استراتيجية تسويقية متكاملة لمشروع ناشئ يقدم خدمات التقنية للشركات مع خطوات التنفيذ والقنوات المقترحة.",
    icon: "Lightbulb",
  },
  {
    id: "4",
    title: "توليد صورة بالذكاء الاصطناعي",
    subtitle: "رسم واحة مستقبلية فائقة الجمال",
    category: "image",
    promptText: "ارسم لي صورة واحة مستقبلية ساحرة في الصحراء بها أشجار نخيل مضيئة ومباني زجاجية حديثة مع غروب الشمس بأسلوب واقعي سينمائي.",
    icon: "Sparkles",
  },
  {
    id: "5",
    title: "ترجمة ومراجعة لغوية",
    subtitle: "صياغة خطاب رسمي احترافي",
    category: "translate",
    promptText: "صغ لي خطاب شكر وتقدير رسمي بلغة عربية فصيحة ومؤثرة موجه إلى فريق العمل بمناسبة نجاح إطلاق المشروع الجديد.",
    icon: "Languages",
  },
];
