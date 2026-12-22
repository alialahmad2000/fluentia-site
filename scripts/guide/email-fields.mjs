/**
 * What every [bracket] in content/emails/*.md means: the fill panel's fields.
 *
 * A field id decides how far a typed value travels:
 *   g.x  the same thing everywhere (your name, your manager …), shared by every template and page
 *   p.x  shared by the templates of one page (one job offer, one interview)
 *   x    this template only (dates, numbers, the recipient …): a wrong shared value is worse than one more field
 *
 * `ar` lists the bracket names the Arabic translation uses for the field. A value is written into the translation only
 * when the Arabic name points at one field (or the two texts repeat it the same number of times, in order).
 * Long sentences and choices are never written into the Arabic.
 *
 * Run `node scripts/check-email-fields.mjs` after editing a template: it fails on an unknown bracket (EN or AR).
 */

// id: [label, "arabic names; …", { type: "long" | "choice", hint, ex }]
const long = { type: "long" };
const choice = { type: "choice" };
export const FIELDS = {
  "g.name": ["اسمك", "اسمك", { ex: "Sara Alqahtani" }],
  "g.job": ["مسماك الوظيفي", "المسمى الوظيفي;المسمى الوظيفي الحالي", { ex: "Accountant" }],
  "g.company": ["اسم شركتك", "شركتك;اسم الشركة;الشركة الحالية", {}],
  "g.dept": ["قسمك", "القسم;قسمي الحالي", { ex: "Finance" }],
  "g.phone": ["رقم جوالك", "رقم الجوال", { ex: "+966 5x xxx xxxx" }],
  "g.email": ["بريدك الإلكتروني", "البريد الإلكتروني", {}],
  "g.linkedin": ["رابط حسابك في لينكدإن", "رابط لينكدإن", {}],
  "g.empid": ["رقمك الوظيفي (إن وُجد)", "الرقم الوظيفي إن وُجد;الرقم الوظيفي، إن وُجد", {}],
  "g.manager": ["اسم مديرك", "اسم المدير;اسم المدير الحالي", { ex: "Mr Ahmed" }],

  "p.hiringmgr": ["اسم مدير التوظيف", "اسم مدير التوظيف", {}],
  "p.position": ["المسمى الوظيفي للوظيفة", "المسمى الوظيفي", { ex: "Project Coordinator" }],
  "p.employer": ["اسم الشركة صاحبة الوظيفة", "اسم الشركة", {}],
  "p.recruiter": ["اسم مسؤول التوظيف", "اسم مسؤول التوظيف", {}],
  "p.lastday": ["آخر يوم عمل لك", "تاريخ آخر يوم عمل", { ex: "31 January" }],

  // people
  recipient: ["اسم المستلم", "الاسم", {}],
  recipient_or_sir: ["اسم المستلم", "الاسم / السادة المحترمين", { hint: "إذا ما تعرف الاسم اكتب Sir or Madam" }],
  recipient_or_team: ["اسم المستلم", "الاسم / فريق التوظيف", { hint: "إذا ما تعرف الاسم اكتب Hiring Team" }],
  hiringmgr: ["اسم مدير التوظيف", "اسم مدير التوظيف", {}],
  hiringmgr_or_team: ["اسم مسؤول التوظيف", "اسم مسؤول التوظيف / فريق التوظيف", { hint: "إذا ما تعرف الاسم اكتب Hiring Team" }],
  surname: ["اسم عائلة المستلم", "اسم العائلة", {}],
  client_surname: ["اسم عائلة العميل", "اسم عائلة العميل", {}],
  client_name: ["اسم العميل", "اسم العميل", {}],
  client_company: ["اسم شركة العميل", "اسم شركة العميل;شركة العميل", {}],
  colleague: ["اسم الزميل", "اسم الزميل", {}],
  mutual: ["اسم الزميل المشترك", "اسم الزميل المشترك", {}],
  replacement: ["من يستلم مهامك", "اسم الزميل أو «من سيحل محلي»", { hint: "اسم الزميل، أو my replacement" }],
  employee: ["اسم الموظف", "اسم الموظف", {}],
  organiser: ["اسم منظّم الاجتماع", "اسم منظّم الاجتماع", {}],
  trainer: ["اسم المدرّب أو المنسّق", "اسم المدرّب أو المنسّق", {}],
  interviewer: ["اسم من قابلك", "اسم المقابِل", {}],
  interviewer_title: ["اسم من سيقابلك ومنصبه", "اسم المقابِل ومنصبه", {}],
  interviewers: ["أسماء المقابِلين ومناصبهم", "الأسماء والمناصب", {}],
  referrer: ["اسم من أوصى بك", "اسم من أوصى بك", {}],
  new_manager: ["اسم مديرك الجديد", "اسم المدير", {}],
  ref_manager: ["اسم المدير الذي كتب التوصية", "اسم المدير", {}],
  name1: ["اسم الشخص الأول", "الاسم 1", {}],
  name2: ["اسم الشخص الثاني", "الاسم 2", {}],
  name3: ["اسم الشخص الثالث", "الاسم 3", {}],
  name4: ["اسم الشخص الرابع", "الاسم 4", {}],
  contact_name: ["اسم مسؤول التواصل", "الاسم", {}],
  contact_phone: ["جوال مسؤول التواصل", "الجوال", {}],
  contact_email: ["إيميل مسؤول التواصل", "الإيميل", {}],

  // companies, teams, places
  company: ["اسم الشركة", "اسم الشركة", {}],
  current_company: ["شركتك الحالية", "اسم الشركة", {}],
  target_company: ["الشركة التي تتقدم لها", "اسم الشركة", {}],
  company_about: ["وصف مختصر لشركتك", "وصف مختصر للشركة", long],
  department: ["القسم المطلوب", "القسم", {}],
  team: ["الفريق أو القسم", "الفريق أو القسم", {}],
  your_team: ["اسم فريقك", "فريقك", {}],
  dept_team: ["فريق القسم الذي تعاملت معه", "فريق القسم", {}],
  dept_or_person: ["القسم أو الشخص", "القسم أو الشخص", {}],
  dept_or_client: ["القسم أو العميل", "القسم أو العميل", {}],
  supplier: ["الجهة الموردة أو القسم", "الجهة الموردة أو القسم", {}],
  client_or_team: ["العميل أو الفريق", "العميل أو الفريق", {}],
  office: ["موقع المكتب", "موقع المكتب", {}],
  road: ["اسم الطريق", "اسم الطريق", { ex: "King Fahd Road" }],
  location: ["مكان المقابلة", "المكان / عبر مايكروسوفت تيمز", { hint: "العنوان، أو on Microsoft Teams" }],
  folder: ["اسم المجلد", "اسم المجلد", {}],
  channel: ["أين أُعلنت الوظيفة داخلياً", "القناة الداخلية", { ex: "the company intranet" }],
  website: ["الموقع أو المنصة", "الموقع أو المنصة", { ex: "LinkedIn" }],
  platform: ["برنامج المقابلة", "زوم / جوجل ميت / مايكروسوفت تيمز", choice],

  // dates and times
  date: ["التاريخ", "التاريخ", { ex: "12 January" }],
  day: ["اليوم", "اليوم", { ex: "Sunday" }],
  day2: ["يوم آخر مناسب", "اليوم", { ex: "Tuesday" }],
  daydate: ["اليوم والتاريخ", "اليوم والتاريخ", { ex: "Sunday, 12 January" }],
  previous_day: ["اليوم الذي تغادر فيه قبل الإجازة", "اليوم السابق", { ex: "Wednesday" }],
  time: ["الوقت", "الوقت", { ex: "10:00 am" }],
  time1: ["الموعد الأول المقترح", "الوقت 1", { ex: "Sunday at 10 am" }],
  time2: ["الموعد الثاني المقترح", "الوقت 2", { ex: "Monday at 1 pm" }],
  arrived_time: ["وقت وصولك", "الوقت", { ex: "9:15 am" }],
  stay_time: ["ستبقى حتى الساعة", "الوقت", { ex: "5:30 pm" }],
  local_time: ["الوقت بتوقيتك (إن اختلف)", "الوقت", {}],
  slot1: ["وقت مناسب أول", "اليوم والوقت", { ex: "Sunday at 10 am" }],
  slot2: ["وقت مناسب ثانٍ", "اليوم والوقت", { ex: "Monday at 1 pm" }],
  slot3: ["وقت مناسب ثالث", "اليوم والوقت", { ex: "Tuesday at 11 am" }],
  option1: ["الخيار الأول", "الخيار 1", {}],
  option2: ["الخيار الثاني", "الخيار 2", {}],
  newopt1: ["الموعد البديل الأول", "الخيار الجديد 1", {}],
  newopt2: ["الموعد البديل الثاني", "الخيار الجديد 2", {}],
  month_free: ["متى تنتهي من التزامك (الشهر)", "الشهر", { ex: "March" }],
  month_again: ["متى تعاود التواصل (الشهر)", "الشهر", { ex: "April" }],
  period: ["المدة", "الفترة", { ex: "two years" }],
  period_recent: ["المدة التي حققت فيها الإنجازين", "الفترة", { ex: "year" }],
  letter_date: ["تاريخ خطاب العرض", "التاريخ", { ex: "3 January" }],
  join_date: ["تاريخ مباشرتك", "التاريخ", { ex: "1 February" }],
  sign_by: ["ستوقّع العقد قبل", "التاريخ", {}],
  answer_by: ["المهلة التي تطلبها", "التاريخ", {}],
  reply_latest: ["آخر موعد سترد فيه", "التاريخ", {}],
  proposed_date: ["تاريخ المباشرة المقترح", "التاريخ المقترح", {}],
  absence_date: ["تاريخ الغياب", "التاريخ", {}],
  finish_by: ["ستنجز المتبقي قبل", "التاريخ", {}],
  meeting_date: ["تاريخ الاجتماع", "التاريخ;اليوم والتاريخ;تاريخ الاجتماع", {}],
  interview_date: ["موعد المقابلة (اليوم والتاريخ)", "التاريخ;اليوم والتاريخ", { ex: "Sunday, 12 January" }],
  busy_date: ["اليوم الذي عندك فيه التزام", "اليوم والتاريخ", {}],
  deliver_by: ["موعد التسليم الذي تلتزم به", "التاريخ", {}],
  materials_by: ["موعد تأكيد المواد", "التاريخ", {}],
  original_date: ["الموعد الأصلي للتسليم", "التاريخ الأصلي", {}],
  data_date: ["متى بدأ العمل فعلياً", "التاريخ", {}],
  new_date: ["الموعد الجديد للتسليم", "التاريخ الجديد", {}],
  draft_date: ["موعد المسودة الأولى", "تاريخ أبكر", {}],
  old_message_date: ["تاريخ رسالتهم", "التاريخ", {}],
  sent_date: ["تاريخ رسالتك الأولى", "التاريخ", {}],
  postpone_date: ["أُجّل القرار حتى", "التاريخ", {}],
  due1: ["موعد مهمة الشخص الأول", "التاريخ", {}],
  due2: ["موعد مهمة الشخص الثاني", "التاريخ", {}],
  plan_date: ["سترسل الخطة المحدثة في", "التاريخ", {}],
  next_meeting: ["تاريخ الاجتماع القادم", "التاريخ", {}],
  decision_date: ["الموعد المتوقع للقرار", "التاريخ", {}],
  proposal_date: ["تاريخ إرسال العرض", "التاريخ", {}],
  checkin_date: ["ستعاود المتابعة في", "التاريخ", {}],
  ordered_date: ["تاريخ أمر الشراء", "التاريخ", {}],
  expected_date: ["موعد التسليم المتوقع", "التاريخ", {}],
  respond_by: ["تنتظر الرد قبل", "التاريخ", {}],
  decide_by: ["ستقررون قبل", "التاريخ", {}],
  received_date: ["تاريخ الاستلام", "التاريخ", {}],
  start_date: ["تاريخ بداية الإجازة", "تاريخ البداية", { ex: "12 January" }],
  end_date: ["تاريخ نهاية الإجازة", "تاريخ النهاية", { ex: "16 January" }],
  return_date: ["تاريخ العودة للعمل", "تاريخ العودة", { ex: "19 January" }],
  wedding_date: ["تاريخ الزواج", "تاريخ الزفاف", {}],
  report_date: ["ستسلّم التقرير قبل", "التاريخ", {}],
  new_return: ["تاريخ العودة الجديد", "تاريخ العودة الجديد", {}],
  original_end: ["تاريخ نهاية الإجازة الأصلي", "تاريخ النهاية الأصلي", {}],
  original_return: ["تاريخ العودة الأصلي", "تاريخ العودة الأصلي", {}],
  leave_date: ["تاريخ الإجازة", "التاريخ", {}],
  confirm_date: ["ستؤكد عودتك في", "التاريخ", {}],
  quit_meeting: ["تاريخ اجتماعكم", "تاريخ الاجتماع", {}],
  notice_end: ["تاريخ انتهاء فترة الإشعار", "تاريخ نهاية فترة الإشعار", {}],
  earlier_date: ["تاريخ الإنهاء الذي تطلبه", "التاريخ الأبكر", {}],
  new_start: ["تاريخ بدئك في العمل الجديد", "تاريخ البدء الجديد", {}],
  handover_date: ["سترسل ملف التسليم قبل", "التاريخ", {}],

  // numbers
  amount: ["الراتب الشهري", "المبلغ", { ex: "SAR 12,000" }],
  minutes: ["كم دقيقة تأخرت", "عدد", { ex: "15" }],
  years: ["سنوات خبرتك", "عدد", { ex: "4" }],
  days: ["عدد الأيام", "عدد", { ex: "3" }],
  duration_min: ["مدة المقابلة بالدقائق", "عدد", { ex: "45" }],
  po_number: ["رقم أمر الشراء أو الطلب", "الرقم", {}],
  reg_number: ["رقم السجل التجاري", "الرقم", {}],
  damaged: ["عدد القطع المتضررة", "عدد", { ex: "3" }],
  total: ["إجمالي عدد القطع", "عدد", { ex: "20" }],
  refno: ["رقم الوظيفة (إن وُجد)", "رقم الوظيفة إن وُجد", {}],

  // subjects of the email
  position: ["المسمى الوظيفي للوظيفة", "المسمى الوظيفي", { ex: "Project Coordinator" }],
  new_job: ["المسمى الوظيفي الجديد", "المسمى الوظيفي الجديد", {}],
  field: ["مجالك", "المجال;مجالك", { ex: "digital marketing" }],
  sector: ["القطاع", "القطاع", { ex: "retail" }],
  meeting: ["اسم الاجتماع", "اسم الاجتماع;اسم اجتماع الفريق", { ex: "weekly planning meeting" }],
  team_meeting: ["اسم اجتماع الفريق", "اسم اجتماع الفريق", { ex: "morning stand-up" }],
  course: ["اسم الدورة", "اسم الدورة", {}],
  event: ["اسم المناسبة", "اسم المناسبة", {}],
  project: ["اسم المشروع", "اسم المشروع;المشروع", {}],
  shared_project: ["المشروع المشترك", "مشروع مشترك", {}],
  project_or_task: ["المشروع أو المهمة", "المشروع أو المهمة", {}],
  task_or_project: ["المهمة أو المشروع", "المهمة أو المشروع", {}],
  task: ["المهمة", "المهمة", {}],
  task1: ["مهمة ستنجزها", "المهمة 1", {}],
  task2: ["مهمة ستسلّمها لزميلك", "المهمة 2", {}],
  task_name: ["اسم المهمة", "اسم المهمة", {}],
  task_or_visit: ["المهمة أو زيارة العميل", "المهمة أو زيارة العميل", {}],
  client_or_task: ["العميل أو المهمة", "العميل أو المهمة", {}],
  current_task: ["مهمتك الحالية", "المهمة الحالية", {}],
  deadline: ["أقرب موعد تسليم", "الموعد", {}],
  project_or_deadline: ["المشروع أو الموعد المتأثر", "المشروع أو الموعد النهائي", {}],
  deliverable: ["العمل المطلوب تسليمه", "المخرج", { ex: "the monthly report" }],
  topic: ["الموضوع", "الموضوع", { ex: "the new budget" }],
  subject: ["موضوع الطلب", "الموضوع", {}],
  original_subject: ["عنوان الإيميل الأصلي", "الموضوع الأصلي", {}],
  matter: ["المسألة المتأثرة", "الموضوع", {}],
  product: ["المنتج أو الخدمة", "المنتج أو الخدمة;الخدمة أو المنتج", {}],
  service: ["الخدمة", "الخدمة", {}],
  items: ["الأصناف والكميات", "الأصناف والكميات", long],
  quantity: ["الكمية أو عدد المستخدمين أو المدة", "الكمية / عدد المستخدمين / المدة", { ex: "20 users" }],
  purpose: ["الغرض", "الغرض", {}],
  document: ["اسم المستند", "اسم المستند", {}],
  commitment: ["الالتزام المتعارض", "التزام آخر", {}],
  item1: ["البند الأول في جدول الأعمال", "البند 1", {}],
  option: ["الخيار الذي تؤيده", "الخيار", {}],
  item2: ["البند الثاني", "البند 2", {}],
  item: ["البند الذي ينتظر قرارك", "البند", {}],
  source: ["مصدر البيانات", "المصدر", {}],
  area: ["المجال", "المجال", {}],
  lesson: ["مهارة أو درس تعلمته", "مهارة أو درس", {}],
  skill_tool: ["أداة أو مهارة من الإعلان", "أداة أو مهارة من الإعلان", { ex: "Excel" }],
  skill1: ["مهارتك الأولى", "المهارة 1", {}],
  skill2: ["مهارتك الثانية", "المهارة 2", {}],
  role: ["القسم أو الدور المطلوب", "القسم أو الدور", {}],
  achievement1: ["إنجازك الأول", "إنجاز 1", long],
  achievement2: ["إنجازك الثاني", "إنجاز 2", long],
  decision1: ["القرار الأول", "القرار 1", long],
  decision2: ["القرار الثاني", "القرار 2", long],
  action1: ["مهمة الشخص الأول", "الإجراء", long],
  action2: ["مهمة الشخص الثاني", "الإجراء", long],
  notice: ["فترة الإشعار في عقدك", "فترة الإشعار كما في عقدك", { ex: "30 days" }],
  drink: ["", "", {}],

  // whole sentences
  reason: ["سبب مختصر", "سبب مختصر;سبب مختصر، مثل: حدثت لدينا حالة طارئة في العائلة واضطررت للسفر إلى مدينة أخرى ذلك الصباح;سبب مختصر، مثل: تغيّرت خطط سفر عائلتي / ما زلت بحاجة لإنهاء إجراء ضروري", long],
  your_question: ["سؤالك", "سؤالك", long],
  quote: ["الجملة كما وردت في الخطاب", "انقل الجملة", long],
  key_points: ["نقطتان أو ثلاث عن الخدمة", "نقطتين أو ثلاث", long],
  answer: ["جوابك المباشر أو عرضك", "الجواب المباشر أو العرض", long],
  need: ["ما تحتاجه منهم بالتحديد", "قرار بشأن كذا / المستند كذا / موعد لمكالمة قصيرة", long],
  discussed: ["موضوع محدد تكلمتم عنه", "موضوع محدد ناقشتموه", long],
  matter_about: ["وصف مختصر للموضوع", "وصف مختصر للموضوع", long],
  short_about: ["ما تعمل عليه باختصار", "وصف مختصر", long],
  achievement: ["إنجازك الأبرز", "إنجاز رئيسي، مثل: أدير فريقاً من خمسة أشخاص وخفّضت زمن الرد على طلبات العملاء", long],
  example: ["مثال قصير", "مثال قصير، مثل: أنهيت مؤخراً شهادة في إعداد التقارير الرقمية;مثال مختصر على إنجاز مناسب", long],
  news: ["مشروع أو خبر يخص الشركة", "مشروع أو منتج أو خبر محدد", long],
  concrete: ["ما الذي أعجبك بالتحديد", "سبب محدد", long],
  what_you_do: ["ما تقدمه شركتك في جملة", "ما تقدمه في جملة واحدة", long],
  specific_need: ["حاجة محددة عند العميل", "حاجة محددة", long],
  specific_question: ["سؤالك المحدد", "سؤال محدد", long],
  learned: ["ما تعلمته", "ما تعلمته، مثل: أن أبلغ عن الخطر مبكراً بدل أن أنتظر حتى يتحول إلى مشكلة", long],

  // choices: the options come from the bracket itself
  clause: ["البند الذي تسأل عنه", "ساعات العمل / فترة التجربة / قسم المزايا", choice],
  away: ["أين ستكون", "مسافراً / مع عائلتي / في مناسبة أخرى", choice],
  cv_extra: ["المرفق مع سيرتك", "خطاب التقديم / ملف الأعمال", choice],
  preparing: ["مرحلة العمل", "إعداد / مراجعة", choice],
  appointment: ["نوع الموعد", "موعد شخصي / ظرف عائلي / موعد في جهة حكومية", choice],
  urgent: ["سبب الاستعجال", "ظرف عائلي عاجل / وضع شخصي غير متوقع", choice],
  clash: ["سبب تغيير الموعد", "تعارض مع موعد تسليم لعميل / التزام لا مفر منه", choice],
  busy_with: ["ما يشغلك حالياً", "مشروع / دورة / التزام مع جهة عملي الحالية", choice],
  next_move: ["ما يتيحه لك العمل الجديد", "أركز على كذا / أعمل قريباً من بيتي / أطور كذا", { hint: "أكمل بطريقتك، مثل: work closer to home" }],
  half: ["يوم أو نصف يوم", "يوماً / نصف يوم", choice],
  audience: ["لمن الموعد النهائي", "العميل / المجلس", choice],
  doc_type: ["نوع المستند", "المستند / التقرير", choice],
  hard_time: ["الظرف الذي مررت به", "ظرف عائلي / ضغط عمل كبير / مرحلة انتقال صعبة", choice],
  offer_state: ["ماذا حصل", "حصلت على عرض من / دخلت القائمة المختصرة لدى", choice],
};
delete FIELDS.drink;

/** English bracket → field, when nothing about the template says otherwise. */
const EN = {
  "Your name": "g.name", "your name": "g.name", "Manager's name": "g.manager", "current manager's name": "g.manager",
  "Your company": "g.company", "your company": "g.company", "current company": "g.company",
  "Phone number": "g.phone", "phone number": "g.phone", "email address": "g.email", "LinkedIn link": "g.linkedin",
  "Employee ID, if used": "g.empid", "Job title": "g.job", "Current job title": "g.job", "current job title": "g.job",
  "Department": "g.dept", "current department": "g.dept",
  "Name": "recipient", "name": "contact_name", "phone": "contact_phone", "email": "contact_email",
  "Name / Sir or Madam": "recipient_or_sir", "Name / Hiring Team": "recipient_or_team",
  "Hiring manager's name": "hiringmgr", "Hiring manager's name / Hiring Team": "hiringmgr_or_team",
  "Surname": "surname", "Client's surname": "client_surname", "Client's name": "client_name", "client company": "client_company",
  "colleague's name": "colleague", "Colleague's name": "colleague", "Mutual colleague's name": "mutual",
  "colleague's name or \"my replacement\"": "replacement", "Employee's name": "employee", "Organiser's name": "organiser",
  "Trainer's or coordinator's name": "trainer", "Interviewer's name": "interviewer", "interviewer's name and title": "interviewer_title",
  "names and titles": "interviewers", "Referrer's name": "referrer", "manager's name": "new_manager",
  "Name 1": "name1", "Name 2": "name2", "Name 3": "name3", "Name 4": "name4",
  "Recruiter's name": "p.recruiter",
  "company name": "company", "Company name": "company", "position title": "p.position",
  "short description of the company": "company_about", "department": "department", "team or department": "team",
  "your team": "your_team", "department's team": "dept_team", "department or person": "dept_or_person",
  "department or client": "dept_or_client", "supplier or department": "supplier", "client or team": "client_or_team",
  "office location": "office", "road name": "road", "location / on Microsoft Teams": "location", "folder name": "folder",
  "internal channel": "channel", "website or platform": "website", "Zoom / Google Meet / Microsoft Teams": "platform",
  "date": "date", "day": "day", "day, date": "daydate", "day and date": "daydate", "previous day": "previous_day",
  "time": "time", "time 1": "time1", "time 2": "time2", "day, time": "slot1", "option 1": "option1", "option 2": "option2",
  "new option 1": "newopt1", "new option 2": "newopt2", "month": "month_free", "period": "period",
  "proposed date": "proposed_date", "original date": "original_date", "new date": "new_date", "earlier date": "draft_date",
  "start date": "start_date", "end date": "end_date", "return date": "return_date", "wedding date": "wedding_date",
  "new return date": "new_return", "original end date": "original_end", "original return date": "original_return",
  "date of meeting": "quit_meeting", "date at the end of notice period": "notice_end", "new start date": "new_start",
  "last working date": "p.lastday", "amount": "amount", "number": "days", "Reference number if any": "refno",
  "job title": "position", "new job title": "new_job", "field": "field", "Your field": "field", "sector": "sector",
  "meeting name": "meeting", "team meeting name": "team_meeting", "course name": "course", "event name": "event",
  "project name": "project", "project": "project", "shared project": "shared_project", "project or task": "project_or_task",
  "task or project": "task_or_project", "task": "task", "task 1": "task1", "task 2": "task2", "task name": "task_name",
  "task or customer visit": "task_or_visit", "client or task": "client_or_task", "current task": "current_task",
  "deadline": "deadline", "project or deadline": "project_or_deadline", "deliverable": "deliverable",
  "topic": "topic", "subject": "subject", "Original subject": "original_subject", "original subject": "original_subject",
  "matter": "matter", "product or service": "product", "service or product": "product", "service": "service",
  "items and quantities": "items", "quantity / number of users / duration": "quantity", "purpose": "purpose",
  "document name": "document", "another commitment": "commitment", "item 1": "item1", "option": "option", "item 2": "item2",
  "item": "item", "source": "source", "area": "area", "skill or lesson": "lesson", "tool or skill from the advert": "skill_tool", "short example of relevant achievement": "example",
  "skill 1": "skill1", "skill 2": "skill2", "department or role": "role", "achievement 1": "achievement1",
  "achievement 2": "achievement2", "decision 1": "decision1", "decision 2": "decision2", "action": "action1",
  "notice period as stated in your contract": "notice", "short reason": "reason", "Short reason": "reason",
  "your question": "your_question", "quote the sentence": "quote", "two or three key points": "key_points",
  "direct answer or offer": "answer", "a decision on X / the document Y / a time for a short call": "need",
  "a specific topic you discussed": "discussed", "short description of the matter": "matter_about", "short description": "short_about",
  "specific project, product or news": "news", "one concrete reason": "concrete", "what you do in one sentence": "what_you_do",
  "specific need": "specific_need", "specific question": "specific_question",
  "the working hours / the probation period / the benefits section": "clause",
  "travelling / with family / attending another event": "away", "cover letter / portfolio": "cv_extra",
  "preparing / reviewing": "preparing", "a personal appointment / a family matter / a government appointment": "appointment",
  "an urgent family matter / an unexpected personal situation": "urgent",
  "a conflict with a client deadline / an unavoidable commitment": "clash",
  "a project / a course / a commitment to my current employer": "busy_with",
  "focus on X / work closer to home / develop Y": "next_move", "a day / a half day": "half", "client / board": "audience",
  "document / report": "doc_type", "a family situation / a heavy workload / a difficult transition": "hard_time",
  "received an offer from / been shortlisted by": "offer_state",
};

/** «Short reason, for example: …» and friends: the field is what stands before «, for example:». */
const EXAMPLE = { "short reason": "reason", "main achievement": "achievement", "what you learned": "learned", "short example": "example", "short example of relevant achievement": "example" };

/** Brackets whose meaning changes from sentence to sentence: twice in one template needs an entry below. */
const AMBIGUOUS = new Set(["date", "time", "number", "day", "day, time", "month", "period", "action", "name"]);

const offer = { "Job title": "p.position", "position title": "p.position", "Hiring manager's name": "p.hiringmgr", "Company name": "p.employer", "company name": "p.employer" };
const PAGE = {
  "accept-job-offer": offer,
  "decline-job-offer": offer,
  "reply-interview-invitation": { "Job title": "p.position", "date": "interview_date", "day, date": "interview_date" },
};

/** One template: bracket → id, or a list of ids in the order the bracket appears (subject first, then body). */
const TEMPLATE = {
  "accept-job-offer#1": { date: ["letter_date", "join_date"] },
  "accept-job-offer#2": { date: "sign_by" },
  "accept-job-offer#3": { date: ["answer_by", "reply_latest"] },
  "apology-absence#1": { date: ["absence_date", "absence_date", "finish_by"] },
  "apology-absence#2": { date: "meeting_date" },
  "apology-absence#3": { date: "date" },
  "apology-late-reply#1": { date: ["deliver_by", "materials_by"] },
  "apology-late-reply#2": { "Job title": "g.job", "Company name": "g.company" },
  "apology-late-reply#4": { date: "old_message_date" },
  "apology-late#1": { time: ["arrived_time", "stay_time"], number: "minutes" },
  "apology-late#2": { number: "minutes" },
  "apology-late#3": { date: "data_date" },
  "apology-late#4": { "Company name": "g.company" },
  "decline-job-offer#4": { month: ["month_free", "month_again"] },
  "email-to-manager#1": { date: "respond_by" },
  "email-to-manager#4": { date: "sent_date" },
  "follow-up#1": { date: "sent_date" },
  "follow-up#2": { date: ["postpone_date", "due1", "due2", "plan_date", "next_meeting"], action: ["action1", "action2"] },
  "follow-up#3": { "Job title": "position", date: ["date", "decision_date"] },
  "follow-up#4": { date: ["proposal_date", "checkin_date"], "Company name": "g.company" },
  "formal-company-email#1": { number: "po_number", date: ["ordered_date", "expected_date", "respond_by"], "Job title": "g.job" },
  "formal-company-email#2": { number: "reg_number", "company name": "g.company", "Company name": "g.company" },
  "formal-company-email#3": { day: ["day", "day2"], date: "decide_by" },
  "formal-company-email#4": { number: ["po_number", "po_number", "damaged", "total"], date: ["received_date", "respond_by"] },
  "job-application#1": { "Job title": "position", number: "years", "company name": ["current_company", "target_company"] },
  "job-application#2": { number: "years", "job title": "g.job", "company name": "target_company" },
  "job-application#3": { "Job title": "position", "company name": "g.company" },
  "job-application#4": { "Job title": "position", "Department": "department", "department": "department", period: ["period", "period_recent"] },
  "leave-request#3": { date: "report_date" },
  "leave-request#5": { date: "leave_date" },
  "meeting-request#1": { "day, time": ["slot1", "slot2", "slot3"] },
  "meeting-request#3": { date: "meeting_date", "day, date": "meeting_date" },
  "reply-interview-invitation#2": { "day, date": "busy_date" },
  "reply-interview-invitation#3": { time: ["time", "local_time"], number: "duration_min" },
  "reply-thank-you#1": { "Company name": "g.company" },
  "resignation#1": { "job title": "g.job", "company name": "g.company" },
  "resignation#2": { "job title": "g.job" },
  "resignation#3": { "job title": "g.job" },
  "resignation#4": { "job title": "g.job", date: "handover_date", "earlier date": "earlier_date" },
  "sick-leave#2": { number: "days" },
  "sick-leave#3": { date: "confirm_date" },
  "thank-you-manager#4": { "Manager's name": "ref_manager" },
};

const BRACKET = /\[([^\]\n]+)\]/g;
export const brackets = (text) => [...String(text).matchAll(BRACKET)].map((m) => m[1]);

/**
 * One parsed :::email block → { en: [id per bracket, subject then body], ar: [id | null per bracket], fields: {id: {…}} }.
 * `ar[i] === null` = keep the Arabic bracket as it is. Throws on anything it does not know.
 */
export function resolveTemplate(slug, n, block) {
  const page = String(slug).replace(/^emails\//, "");
  const key = `${page}#${n}`;
  const own = TEMPLATE[key] || {};
  const bad = (msg) => { throw new Error(`email fields: ${key}: ${msg} (scripts/guide/email-fields.mjs)`); };
  const seen = {};
  const fields = {};
  const list = brackets(`${block.subject || ""}\n${block.en}`);
  const count = list.reduce((m, b) => ((m[b] = (m[b] || 0) + 1), m), {});
  const en = list.map((raw) => {
    const i = (seen[raw] = (seen[raw] ?? -1) + 1);
    const eg = raw.match(/^(.*?), for example:\s*(.*)$/i);
    let rule = own[raw] ?? PAGE[page]?.[raw];
    if (Array.isArray(rule)) {
      if (rule.length !== count[raw]) bad(`[${raw}] appears ${count[raw]}× but ${rule.length} ids are listed`);
      rule = rule[i];
    } else if (rule === undefined) {
      if (AMBIGUOUS.has(raw) && count[raw] > 1) bad(`[${raw}] appears ${count[raw]}×: say which is which in TEMPLATE`);
      rule = eg ? EXAMPLE[eg[1].toLowerCase()] : EN[raw];
    }
    if (!rule) bad(`no field for [${raw}]`);
    const def = FIELDS[rule];
    if (!def || !/[\u0600-\u06FF]/.test(def[0])) bad(`field «${rule}» has no Arabic label`);
    if (!fields[rule]) {
      const [label, , extra] = def;
      fields[rule] = { label, ...extra };
      if (extra.type === "choice") {
        if (!raw.includes(" / ")) bad(`[${raw}] is mapped to the choice «${rule}» but has no « / »`);
        fields[rule].options = raw.split(" / ");
      }
      if (eg) fields[rule].ex = eg[2];
    }
    return rule;
  });

  // Arabic: group the Arabic brackets by name, find which English occurrences each name can be
  const arList = brackets(block.ar);
  const arCount = arList.reduce((m, b) => ((m[b] = (m[b] || 0) + 1), m), {});
  const arSeen = {};
  const ar = arList.map((name) => {
    const i = (arSeen[name] = (arSeen[name] ?? -1) + 1);
    const hits = en.filter((id) => FIELDS[id][1].split(";").includes(name));
    if (!hits.length) bad(`the Arabic bracket [${name}] matches no field of this template`);
    let ids = [...new Set(hits)];
    // two fields claim the name: drop the one that is already there under its other name («المسمى الوظيفي الحالي»)
    if (ids.length > 1 && hits.length !== arCount[name]) {
      const own = ids.filter((id) => !FIELDS[id][1].split(";").some((other) => other !== name && arCount[other]));
      if (own.length) ids = own;
    }
    const id = ids.length === 1 ? ids[0] : hits.length === arCount[name] ? hits[i] : null;
    return id && !fields[id].type ? id : null;
  });
  return { en, ar, fields };
}
