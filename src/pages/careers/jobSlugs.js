/** The named leadership jobs, in the order they are listed. Plain data: imported by the router, seo.js, the light-route list and the pages. */
export const JOB_SLUGS = ["sales-lead", "academic-director", "student-success", "creator-teacher", "growth-lead", "operations-lead", "b2b-lead"];
export const jobPath = (slug, en) => `${en ? "/en" : ""}/careers/${slug}`;

/** [Arabic title, Arabic line, English title, English line] — spec §3. Light on purpose: seo.js reads it too. */
export const JOB_HEADS = {
  "sales-lead": ["قائد/ة المبيعات", "إقفال البيعات بنفسك أول، وبعدها بناء الفريق اللي يقفل معك.", "Founding Sales Lead", "Close sales yourself first, then build the team that closes with you."],
  "academic-director": ["المدير/ة الأكاديمي/ة", "مسؤولية جودة كل حصة، من اختيار المدرّب إلى تطوّر الطالب.", "Academic Director", "Responsible for the quality of every class, from choosing the trainer to the student’s progress."],
  "student-success": ["مدير/ة نجاح الطلاب", "كل طالب يحضر ويتطور ويكمل، وما أحد يختفي بدون ما نعرف ليش.", "Head of Student Success", "Every student attends, progresses and continues, and nobody disappears without us knowing why."],
  "creator-teacher": ["مدرّب/ة إنجليزي وصانع/ة محتوى", "تدريس قوي داخل الحصة، وحضور يوقّف الناس قدام الكاميرا.", "Creator-Teacher", "Strong teaching in class, and a presence on camera that makes people stop."],
  "growth-lead": ["مدير/ة النمو", "مسؤولية الرحلة كاملة، من أول مشاهدة إلى اشتراك مدفوع.", "Head of Growth", "Own the whole journey, from the first view to a paid subscription."],
  "operations-lead": ["مدير/ة العمليات", "كل شي يمشي في وقته، وما يحتاج أحد يذكّر أحد.", "Head of Operations", "Everything happens on time, and nobody needs to remind anybody."],
  "b2b-lead": ["مدير/ة مبيعات الشركات", "فتح باب الشركات: تدريب إنجليزي للموظفين على مواقف شغلهم.", "Head of Corporate Sales", "Open the corporate door: English training for employees, built on their real work situations."],
};
