/* Writing helpers for /tools/cv. Every English line is a pattern: facts are [blanks] the visitor fills, never invented.
 * The verbs are the CV article's list (src/content/articles.js, «أفعال جاهزة لوصف الخبرة») grouped by type of work.
 * Bullet patterns are [past, present]: past for finished work, present for ongoing duties in the current job. */

export const WORK_TYPES = [
  { id: "lead", ar: "قيادة وإدارة", verbs: [["Led", "Lead"], ["Managed", "Manage"], ["Supervised", "Supervise"]], lines: [
    ["Led a team of [number] to deliver [project or goal]", "Lead a team of [number] to deliver [project or goal]"],
    ["Supervised the daily work of [number] employees in the [department name] department", "Supervise the daily work of [number] employees in the [department name] department"],
    ["Managed [task or area] with a budget of [amount] SAR", "Manage [task or area] with a budget of [amount] SAR"],
  ] },
  { id: "build", ar: "بناء وتطوير", verbs: [["Developed", "Develop"], ["Designed", "Design"], ["Launched", "Launch"]], lines: [
    ["Developed a [process, report or tool] that helped the team [result]", "Develop [processes, reports or tools] that help the team [result]"],
    ["Designed [what you designed] for [who used it]", "Design [what you design] for [who uses it]"],
    ["Launched [product, service or project] in [month and year]", "Launch [products, services or projects] for [who they serve]"],
  ] },
  { id: "improve", ar: "تحسين وتبسيط", verbs: [["Improved", "Improve"], ["Streamlined", "Streamline"], ["Reduced", "Reduce"]], lines: [
    ["Improved [process] by [what you changed], saving [number] hours a week", "Improve [process] by [what you change], saving [number] hours a week"],
    ["Streamlined the [name] process and cut the time needed from [old time] to [new time]", "Streamline the [name] process to cut the time needed from [old time] to [new time]"],
    ["Reduced [errors, costs or complaints] by [percentage]% through [action]", "Reduce [errors, costs or complaints] through [action]"],
  ] },
  { id: "results", ar: "نتائج وأرقام", verbs: [["Increased", "Increase"], ["Grew", "Grow"], ["Exceeded", "Exceed"]], lines: [
    ["Increased [sales, users or output] by [percentage]% in [period]", "Work to increase [sales, users or output] through [action]"],
    ["Exceeded the [monthly or yearly] target by [percentage]%", "Exceed the [monthly or yearly] target on a regular basis"],
    ["Grew [what grew] from [starting number] to [new number] in [period]", "Grow [what you grow] through [action]"],
  ] },
  { id: "sales", ar: "مبيعات وتفاوض", verbs: [["Negotiated", "Negotiate"], ["Secured", "Secure"], ["Closed", "Close"]], lines: [
    ["Negotiated with [number] [suppliers or clients] to [result]", "Negotiate with [suppliers or clients] to [result]"],
    ["Secured [number] new clients in [period]", "Secure new clients through [channel or method]"],
    ["Closed deals worth [amount] SAR in [period]", "Close deals with [type of client]"],
  ] },
  { id: "finance", ar: "مالية وتحليل", verbs: [["Analyzed", "Analyze"], ["Reconciled", "Reconcile"], ["Prepared", "Prepare"]], lines: [
    ["Prepared [monthly or weekly] reports on [subject] for [who reads them]", "Prepare [monthly or weekly] reports on [subject] for [who reads them]"],
    ["Reconciled [number] accounts each month and followed up on differences", "Reconcile [number] accounts each month and follow up on differences"],
    ["Analyzed [type of data] and recommended [action]", "Analyze [type of data] and recommend [type of action]"],
  ] },
  { id: "training", ar: "تدريب وتوجيه", verbs: [["Trained", "Train"], ["Mentored", "Mentor"], ["Onboarded", "Onboard"]], lines: [
    ["Trained [number] new employees on [system or task]", "Train new employees on [system or task]"],
    ["Mentored [number] colleagues or trainees in [skill]", "Mentor colleagues and trainees in [skill]"],
    ["Onboarded [number] new staff and prepared [guide or material] for them", "Onboard new staff and prepare [guides or materials] for them"],
  ] },
  { id: "coordination", ar: "تنسيق وتنظيم", verbs: [["Coordinated", "Coordinate"], ["Organized", "Organize"], ["Scheduled", "Schedule"]], lines: [
    ["Coordinated with [teams or departments] to complete [task] on time", "Coordinate with [teams or departments] to complete [task] on time"],
    ["Organized [number] [events or meetings] for [audience]", "Organize [events or meetings] for [audience]"],
    ["Scheduled [appointments, shifts or deliveries] for [number] [people or sites]", "Schedule [appointments, shifts or deliveries] for [number] [people or sites]"],
  ] },
  { id: "service", ar: "خدمة عملاء", verbs: [["Resolved", "Resolve"], ["Handled", "Handle"], ["Responded to", "Respond to"]], lines: [
    ["Handled an average of [number] customer requests a day", "Handle an average of [number] customer requests a day"],
    ["Resolved customer complaints about [subject] within [time]", "Resolve customer complaints about [subject] within [time]"],
    ["Responded to customer questions by [phone, email or chat] in [languages]", "Respond to customer questions by [phone, email or chat] in [languages]"],
  ] },
  { id: "systems", ar: "أنظمة وتقنية", verbs: [["Implemented", "Implement"], ["Automated", "Automate"], ["Migrated", "Migrate"]], lines: [
    ["Implemented [system name] across [number] [branches or departments]", "Support and maintain [system name] across [number] [branches or departments]"],
    ["Automated [task] using [tool], saving [number] hours a month", "Automate [tasks] using [tool] to save time"],
    ["Migrated [data or records] from [old system] to [new system]", "Migrate [data or records] from [old system] to [new system]"],
  ] },
];

/* The 11 work-english fields (src/content/work-english/*.js) plus «مجال ثاني». `exp` = with experience, `grad` = fresh graduate. */
export const FIELDS = [
  { id: "accounting", ar: "المحاسبة",
    exp: "Accountant with [number] years of experience in [area, e.g. accounts payable or financial reporting]. Skilled in [accounting software] and [second skill]. Seeking to support accurate and timely reporting at [company name].",
    grad: "Accounting graduate from [university name], [year]. Completed [training or project] at [organization]. Familiar with [software or tool] and seeking a junior accounting role to build experience in [area].",
    skills: ["Financial reporting", "Accounts payable", "Accounts receivable", "Bank reconciliation", "Month-end closing", "VAT returns", "Microsoft Excel", "SAP"] },
  { id: "banking", ar: "البنوك",
    exp: "Banking professional with [number] years of experience in [area, e.g. retail banking or credit]. Strong in [skill] and [second skill]. Seeking a [job title] role where customer service and accuracy matter.",
    grad: "[Major] graduate from [university name], [year], interested in [area of banking]. Completed [training or internship] at [organization]. Seeking an entry-level role to develop skills in [area].",
    skills: ["Customer service", "Retail banking", "Credit analysis", "Cash handling", "KYC procedures", "Anti-money laundering (AML)", "Cross-selling", "Microsoft Excel"] },
  { id: "engineering", ar: "الهندسة",
    exp: "[Discipline] engineer with [number] years of experience in [type of projects]. Experienced in [main task] and [software]. Seeking a [job title] role on projects in [sector or city].",
    grad: "[Discipline] engineering graduate from [university name], [year]. Graduation project: [project title]. Trained at [organization] and familiar with [software]. Seeking a junior engineering role.",
    skills: ["AutoCAD", "Revit", "Primavera P6", "Project planning", "Site supervision", "Quality control", "Technical reports", "Health and safety"] },
  { id: "hr", ar: "الموارد البشرية",
    exp: "HR specialist with [number] years of experience in [area, e.g. recruitment or payroll]. Familiar with [HR system] and Saudi Labor Law. Seeking to support hiring and employee services at [company name].",
    grad: "[Major] graduate from [university name], [year], interested in human resources. Completed [training or course] in [topic]. Seeking a junior HR role to build experience in [area].",
    skills: ["Recruitment", "Onboarding", "Payroll", "Employee relations", "Saudi Labor Law", "GOSI", "Performance reviews", "Microsoft Excel"] },
  { id: "it", ar: "تقنية المعلومات",
    exp: "IT professional with [number] years of experience in [area, e.g. technical support or software development]. Skilled in [tools or languages]. Seeking a [job title] role to improve [systems or services].",
    grad: "[Major] graduate from [university name], [year]. Built [project name] using [tools or languages]. Seeking an entry-level role in [area of IT].",
    skills: ["Technical support", "Windows Server", "Networking", "Cybersecurity basics", "SQL", "Python", "JavaScript", "Cloud services"] },
  { id: "legal", ar: "الشؤون القانونية",
    exp: "Legal professional with [number] years of experience in [area, e.g. contracts or labor cases]. Experienced in drafting and reviewing [type of documents]. Seeking a [job title] role at [organization].",
    grad: "Law graduate from [university name], [year], interested in [area of law]. Completed [training] at [organization]. Seeking a trainee role to develop skills in legal research and drafting.",
    skills: ["Contract drafting", "Contract review", "Legal research", "Legal writing", "Saudi Labor Law", "Companies Law", "Compliance", "Negotiation"] },
  { id: "marketing", ar: "التسويق",
    exp: "Marketing specialist with [number] years of experience in [area, e.g. digital marketing or content]. Ran campaigns on [platforms] for [type of audience]. Seeking a [job title] role to grow [brand or product].",
    grad: "[Major] graduate from [university name], [year], interested in marketing. Created content for [project or account] and familiar with [tools]. Seeking a junior marketing role.",
    skills: ["Digital marketing", "Content writing", "Social media management", "Paid ads", "SEO", "Google Analytics", "Canva", "Market research"] },
  { id: "medical-lab", ar: "المختبرات الطبية",
    exp: "Medical laboratory specialist with [number] years of experience in [section, e.g. hematology or microbiology]. Experienced with [analyzers or techniques] and quality control. Holds [license, e.g. SCFHS registration].",
    grad: "Medical laboratory sciences graduate from [university name], [year]. Completed an internship at [hospital name] with rotations in [sections]. Seeking a laboratory specialist role.",
    skills: ["Sample collection", "Hematology", "Clinical chemistry", "Microbiology", "Blood bank", "Quality control", "Laboratory information system (LIS)", "Infection control"] },
  { id: "medical", ar: "المجال الطبي",
    exp: "[Job title] with [number] years of clinical experience in [specialty or department]. Focused on patient safety and clear communication. Holds [license, e.g. SCFHS registration].",
    grad: "[Major] graduate from [university name], [year]. Completed an internship at [hospital name] with rotations in [departments]. Seeking a [job title] role.",
    skills: ["Patient care", "Patient assessment", "Medical records", "Electronic health records", "Basic Life Support (BLS)", "Infection control", "Patient education", "Teamwork"] },
  { id: "nursing", ar: "التمريض",
    exp: "Registered nurse with [number] years of experience in [unit, e.g. emergency or intensive care]. Skilled in [main skills] and patient education. Holds [license, e.g. SCFHS registration].",
    grad: "Nursing graduate from [university name], [year]. Completed an internship at [hospital name] with rotations in [units]. Seeking a staff nurse position.",
    skills: ["Patient assessment", "Medication administration", "Vital signs monitoring", "Wound care", "Basic Life Support (BLS)", "Infection control", "Nursing documentation", "Patient education"] },
  { id: "pharmacy", ar: "الصيدلة",
    exp: "Pharmacist with [number] years of experience in [setting, e.g. hospital or community pharmacy]. Skilled in dispensing, patient counseling and [third skill]. Holds [license, e.g. SCFHS registration].",
    grad: "Pharmacy graduate from [university name], [year]. Completed training rotations at [places] in [areas]. Seeking a pharmacist position in [setting].",
    skills: ["Dispensing", "Patient counseling", "Drug interaction checks", "Inventory management", "Clinical pharmacy", "Pharmacy information system", "Insurance claims", "Infection control"] },
  { id: "general", ar: "مجال ثاني (إداري، خدمة عملاء…)",
    exp: "[Job title] with [number] years of experience in [area]. Skilled in [first skill] and [second skill]. Seeking a role that helps [company or team] to [goal].",
    grad: "[Major] graduate from [university name], [year]. Completed [training or project] in [topic]. Seeking an entry-level role in [area].",
    skills: ["Customer service", "Data entry", "Microsoft Office", "Scheduling", "Report writing", "Time management", "Teamwork", "Problem solving"] },
];

export const LEVELS = ["Native", "Fluent", "Advanced (C1)", "Upper intermediate (B2)", "Intermediate (B1)", "Elementary (A2)", "Beginner (A1)"];
