import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth-crypto";

export function seedDatabase(db: DatabaseSync): void {
  const existingUsers = db
    .prepare("SELECT COUNT(*) as count FROM users")
    .get() as { count: number };
  if (existingUsers.count > 0) {
    return;
  }

  db.exec("BEGIN");
  try {
    // 1. Seed Users (Demo accounts for local testing across all 3 roles)
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash, role, full_name, age_group, guardian_consent)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const studentRes = insertUser.run(
      "ayesha.student@manzivo.demo",
      hashPassword("Student@123"),
      "student",
      "Ayesha Tariq",
      "16-17",
      1
    );
    const studentId = Number(studentRes.lastInsertRowid);

    const counsellor1Res = insertUser.run(
      "sana.counsellor@manzivo.demo",
      hashPassword("Counsellor@123"),
      "counsellor",
      "Sana Mahmood (Demo)",
      "25+",
      1
    );
    const counsellor1Id = Number(counsellor1Res.lastInsertRowid);

    const counsellor2Res = insertUser.run(
      "bilal.counsellor@manzivo.demo",
      hashPassword("Counsellor@123"),
      "counsellor",
      "Bilal Qureshi (Demo)",
      "25+",
      1
    );
    const counsellor2Id = Number(counsellor2Res.lastInsertRowid);

    insertUser.run(
      "admin@manzivo.demo",
      hashPassword("Admin@123"),
      "admin",
      "MANZIVO Admin",
      "25+",
      1
    );

    // 2. Student Profile for Demo Student
    db.prepare(`
      INSERT INTO student_profiles (
        user_id, education_level, current_subjects, favorite_subjects,
        interests, skills, career_goals, preferred_location, budget_preference, onboarding_completed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      studentId,
      "Intermediate (FSc Pre-Engineering / ICS)",
      JSON.stringify(["Mathematics", "Physics", "Computer Science", "English"]),
      JSON.stringify(["Mathematics", "Computer Science"]),
      JSON.stringify(["Technology & Software", "Problem Solving", "Product Design"]),
      JSON.stringify(["Basic HTML/CSS", "Problem Solving", "Communication", "MS Excel"]),
      "Understand whether BS Software Engineering or BS Data Science fits me better, and find scholarships in Lahore or Islamabad.",
      "Lahore / Islamabad",
      "Public university or merit scholarship preferred",
      1
    );

    // 3. Seed Careers
    const insertCareer = db.prepare(`
      INSERT INTO careers (
        slug, title, category, short_description, day_to_day, required_skills,
        education_requirements, related_degree_slugs, potential_challenges,
        learning_starting_points, work_environment, learning_pathways,
        opportunities_to_explore, interest_tags
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const careersData = [
      {
        slug: "software-engineering",
        title: "Software Engineering",
        category: "Technology",
        short_description:
          "Design, build, test, and maintain web, mobile, and backend software systems that solve real problems.",
        day_to_day:
          "Writing and reviewing code, breaking down product requirements into technical tasks, debugging issues, collaborating with designers and product managers, and shipping reliable updates.",
        required_skills: [
          "Programming Logic & Problem Solving",
          "Data Structures & Algorithms",
          "Web Fundamentals (HTML, CSS, JavaScript)",
          "Version Control (Git)",
          "Database Basics (SQL)",
          "Clear Written Communication",
        ],
        education_requirements:
          "Typically a 4-year BS in Software Engineering or Computer Science after Intermediate (ICS / FSc Pre-Engineering, or FSc Pre-Medical with additional math where universities allow).",
        related_degree_slugs: ["bs-software-engineering", "bs-computer-science"],
        potential_challenges: [
          "Requires continuous learning as tools and frameworks evolve.",
          "Debugging complex issues demands patience and structured thinking.",
          "Entry-level roles increasingly expect portfolio projects beyond university grades.",
        ],
        learning_starting_points: [
          "Learn Python or JavaScript fundamentals through free interactive exercises.",
          "Build 2 small practical web pages or CLI calculators.",
          "Try the Programming challenge in the MANZIVO Career Testing Lab.",
        ],
        work_environment:
          "Tech companies, software houses, startups, banks, or remote international teams; mostly collaborative desk-based teamwork.",
        learning_pathways: [
          "Intermediate (ICS/FSc) -> BS CS/SE -> Beginner GitHub Projects -> Summer Internship",
          "Self-paced CS50 / freeCodeCamp alongside Intermediate studies",
        ],
        opportunities_to_explore: [
          "DigiSkills Freelancing & WordPress/Programming tracks",
          "University coding societies and hackathons",
          "Open-source beginner contributions",
        ],
        interest_tags: ["technology", "problem-solving", "logic", "building"],
      },
      {
        slug: "data-analytics-bi",
        title: "Data Analytics & Business Intelligence",
        category: "Data & Analytics",
        short_description:
          "Turn raw spreadsheets and business records into clear insights, charts, and recommendations for decision-makers.",
        day_to_day:
          "Cleaning messy datasets, writing SQL queries, building dashboards, spotting trends in customer or operational metrics, and presenting findings clearly to non-technical teams.",
        required_skills: [
          "Spreadsheet Modeling (Excel / Google Sheets)",
          "SQL Querying",
          "Data Visualization & Storytelling",
          "Basic Statistics & Probability",
          "Python or R Basics",
          "Critical Business Questioning",
        ],
        education_requirements:
          "BS Data Science, BS Computer Science, BS Statistics, or BBA/BS Economics with quantitative and analytics electives.",
        related_degree_slugs: ["bs-data-science", "bs-computer-science", "bba-business-analytics"],
        potential_challenges: [
          "Real-world data is often incomplete and takes effort to clean.",
          "Insights only create value if you explain them clearly to stakeholders.",
          "Requires comfort with numbers, ratios, and careful checking.",
        ],
        learning_starting_points: [
          "Master Excel formulas (SUMIFS, XLOOKUP, Pivot Tables) on a small dataset.",
          "Practice writing basic SQL SELECT and GROUP BY queries.",
          "Try the Data Analysis challenge in the Career Testing Lab.",
        ],
        work_environment:
          "E-commerce platforms, telecoms, banks, healthcare networks, and consulting firms; analytical office or hybrid work.",
        learning_pathways: [
          "Intermediate (ICS / ICom / FSc) -> BS Data Science or Quantitative Business -> Portfolio of 3 data dashboards",
        ],
        opportunities_to_explore: [
          "Google Data Analytics beginner track (with financial aid)",
          "Kaggle beginner datasets",
        ],
        interest_tags: ["data", "math", "research", "business", "problem-solving"],
      },
      {
        slug: "ui-ux-product-design",
        title: "UI/UX & Digital Product Design",
        category: "Design & Creative",
        short_description:
          "Shape how websites and mobile apps look, feel, and guide users smoothly from confusion to clarity.",
        day_to_day:
          "Interviewing users to understand frustrations, sketching wireframes, creating interactive prototypes in Figma, selecting typography and color systems, and collaborating with developers.",
        required_skills: [
          "Visual Hierarchy & Typography",
          "Wireframing & Prototyping (Figma)",
          "User Empathy & Research Interviews",
          "Design Systems & Accessibility",
          "Clear Design Rationale",
          "Basic HTML/CSS Awareness",
        ],
        education_requirements:
          "BFA / BS Communication Design, BS Computer Science / HCI, or multidisciplinary portfolios built alongside business or tech degrees.",
        related_degree_slugs: ["bdes-communication-design", "bs-software-engineering"],
        potential_challenges: [
          "Design decisions are regularly critiqued and revised.",
          "Balancing visual aesthetics with usability and technical constraints.",
          "Building a strong case-study portfolio takes thoughtful documentation.",
        ],
        learning_starting_points: [
          "Redesign a confusing app screen you use daily and explain what changed.",
          "Learn Figma Auto-Layout and basic contrast/accessibility checks.",
          "Complete the Graphic Design challenge in the Career Testing Lab.",
        ],
        work_environment:
          "Product startups, digital agencies, fintechs, or remote design teams; highly visual and collaborative.",
        learning_pathways: [
          "Any Intermediate stream -> Design or CS degree + 3 documented UX case studies",
        ],
        opportunities_to_explore: [
          "DigiSkills Graphic Design track",
          "Student tech society design lead roles",
        ],
        interest_tags: ["creative", "design", "visual", "empathy", "technology"],
      },
      {
        slug: "digital-marketing-growth",
        title: "Digital Marketing & Brand Strategy",
        category: "Business & Communication",
        short_description:
          "Understand audiences, craft compelling campaigns, and grow products through content, social channels, and measurable experiments.",
        day_to_day:
          "Researching customer needs, planning content calendars, running search or social campaigns, analyzing click-through and conversion numbers, and refining messaging.",
        required_skills: [
          "Audience Research & Positioning",
          "Clear Copywriting & Storytelling",
          "Campaign Analytics Basics",
          "SEO & Content Strategy",
          "Social & Community Management",
          "Experimentation Mindset",
        ],
        education_requirements:
          "BBA, BS Mass Communication, BS Media Studies, or BS Marketing; accessible from ICom, FA, FSc, or ICS.",
        related_degree_slugs: ["bba-business-analytics", "bs-media-communication"],
        potential_challenges: [
          "Standing out in crowded social feeds requires originality and testing.",
          "Platforms and algorithms shift frequently.",
          "Needs both creative writing and comfort reading campaign metrics.",
        ],
        learning_starting_points: [
          "Pick a local student service and draft a 1-page audience and message brief.",
          "Learn fundamentals of SEO and email storytelling.",
          "Try the Marketing challenge in the Career Testing Lab.",
        ],
        work_environment:
          "Consumer brands, startups, creative agencies, e-commerce teams, or freelance consultancy.",
        learning_pathways: [
          "Intermediate (ICom / FA / FSc / ICS) -> BBA or Media Studies -> Real campus campaign or internship",
        ],
        opportunities_to_explore: [
          "DigiSkills Digital Marketing course",
          "Managing social outreach for a school or NGO initiative",
        ],
        interest_tags: ["communication", "creative", "business", "persuasion"],
      },
      {
        slug: "chartered-accountancy-fintech",
        title: "Accounting, Finance & FinTech",
        category: "Finance & Business",
        short_description:
          "Guide organizations with financial reporting, auditing, budgeting, and modern digital finance systems.",
        day_to_day:
          "Preparing and verifying financial statements, reviewing tax and regulatory compliance, analyzing cash flow and budgets, and using accounting or ERP software.",
        required_skills: [
          "Financial Accounting Principles",
          "Numerical Accuracy & Attention to Detail",
          "Spreadsheet & Financial Modeling",
          "Regulatory & Ethics Awareness",
          "Analytical Report Writing",
          "Time Management for Exams",
        ],
        education_requirements:
          "ICAP Chartered Accountancy (CA) pathway (available directly after Intermediate), ACCA, or BS Accounting & Finance (BSAF).",
        related_degree_slugs: ["bs-accounting-finance", "bba-business-analytics"],
        potential_challenges: [
          "Professional exams (such as CA/ACCA) require disciplined multi-year study.",
          "High responsibility for accuracy and ethical standards.",
          "Long reporting cycles during audit or tax seasons.",
        ],
        learning_starting_points: [
          "Understand basic income statements and cash flow using a personal budget sheet.",
          "Review official ICAP or university BSAF syllabi before committing.",
        ],
        work_environment:
          "Audit firms, banks, fintech companies, corporate finance departments, or advisory practices.",
        learning_pathways: [
          "Intermediate (ICom / FSc / ICS) -> BS Accounting & Finance OR ICAP CA Foundation",
        ],
        opportunities_to_explore: [
          "University finance & investment clubs",
          "Free introductory accounting courses",
        ],
        interest_tags: ["finance", "math", "structured", "business"],
      },
      {
        slug: "electrical-embedded-engineering",
        title: "Electrical & Embedded Systems Engineering",
        category: "Engineering & Hardware",
        short_description:
          "Build physical electronic systems, power networks, IoT sensors, and smart hardware controlled by embedded software.",
        day_to_day:
          "Designing circuit schematics, testing microcontrollers (like Arduino or STM32), reading hardware datasheets, troubleshooting lab prototypes, and writing low-level C/C++ firmware.",
        required_skills: [
          "Physics & Circuit Fundamentals",
          "C / C++ Embedded Programming",
          "Microcontroller Prototyping",
          "Mathematical Modeling",
          "Lab Safety & Hardware Testing",
          "Technical Documentation",
        ],
        education_requirements:
          "4-year BE / BS Electrical Engineering or Computer Engineering after FSc Pre-Engineering (or equivalent) and entry test.",
        related_degree_slugs: ["bs-electrical-engineering", "bs-computer-science"],
        potential_challenges: [
          "Heavy mathematics and physics coursework in early semesters.",
          "Hardware debugging takes physical lab tools and patience.",
          "Requires PEC-accredited degree recognition for regulated engineering roles.",
        ],
        learning_pathways: [
          "FSc Pre-Engineering -> PEC-recognized BE/BS Electrical Engineering -> Hardware robotics projects",
        ],
        learning_starting_points: [
          "Simulate simple LED and sensor circuits in free browser tools like Tinkercad.",
          "Review Ohm's Law and basic C programming.",
        ],
        work_environment:
          "Energy companies, telecom infrastructure, robotics labs, industrial automation, and R&D centers.",
        opportunities_to_explore: [
          "University robotics competitions",
          "Ignite / NIC hardware startup showcases",
        ],
        interest_tags: ["engineering", "physics", "hardware", "problem-solving"],
      },
      {
        slug: "healthcare-biotech-informatics",
        title: "Biotechnology & Health Informatics",
        category: "Healthcare & Life Sciences",
        short_description:
          "Connect biology, laboratory science, and health data to improve diagnostics, medicines, and patient care systems.",
        day_to_day:
          "Running lab analyses or analyzing biological/clinical datasets, maintaining strict research documentation, studying disease or genetic patterns, and supporting healthcare innovation.",
        required_skills: [
          "Biology & Chemistry Foundations",
          "Scientific Method & Lab Precision",
          "Data Interpretation & Statistics",
          "Ethical Research Practices",
          "Technical Reading & Writing",
          "Team Collaboration",
        ],
        education_requirements:
          "BS Biotechnology, BS Bioinformatics, or BS Public Health — especially suited for FSc Pre-Medical students exploring careers beyond MBBS.",
        related_degree_slugs: ["bs-biotechnology", "bs-data-science"],
        potential_challenges: [
          "Research and lab careers often reward postgraduate specialization.",
          "Local R&D industry roles can be competitive; building data/bioinformatics skills widens options.",
          "Requires patience for careful, repetitive experimental protocols.",
        ],
        learning_starting_points: [
          "Explore introductory bioinformatics and how DNA sequences are analyzed computationally.",
          "Talk to university faculty or read local biotech research profiles.",
        ],
        work_environment:
          "Diagnostic labs, pharmaceutical companies, university research centers, hospitals, and public health NGOs.",
        learning_pathways: [
          "FSc Pre-Medical -> BS Biotechnology / BS Bioinformatics -> Lab or Health Data internship",
        ],
        opportunities_to_explore: [
          "Science olympiads and health innovation challenges",
          "Introductory Python for Biology tutorials",
        ],
        interest_tags: ["biology", "healthcare", "research", "science"],
      },
      {
        slug: "entrepreneurship-product-management",
        title: "Entrepreneurship & Product Management",
        category: "Leadership & Innovation",
        short_description:
          "Spot everyday problems, talk to real users, coordinate designers and engineers, and launch practical ventures or products.",
        day_to_day:
          "Interviewing customers, prioritizing what features matter most, mapping simple business models, testing small prototypes, and aligning teams around clear goals.",
        required_skills: [
          "Problem Discovery & User Interviews",
          "Structured Decision Making",
          "Basic Business & Unit Economics",
          "Communication & Team Alignment",
          "Wireframing / MVP Scoping",
          "Resilience Under Uncertainty",
        ],
        education_requirements:
          "Accessible from multiple degrees (BBA, BS Computer Science, BS Engineering, or Economics); strong real-world initiative matters greatly.",
        related_degree_slugs: ["bba-business-analytics", "bs-software-engineering"],
        potential_challenges: [
          "High ambiguity — there is rarely one textbook answer.",
          "Most first ideas need significant iteration based on user feedback.",
          "Requires balancing optimism with honest testing of assumptions.",
        ],
        learning_starting_points: [
          "Shadow a small local business or student service and list 3 customer pain points.",
          "Complete the Entrepreneurship MVP challenge in the MANZIVO Career Testing Lab.",
        ],
        work_environment:
          "National Incubation Centers (NICs), tech startups, product teams, or independent ventures.",
        learning_pathways: [
          "Any Intermediate stream -> Business or Tech degree + campus startup incubator projects",
        ],
        opportunities_to_explore: [
          "National Incubation Center (NIC) student fellowships",
          "Hult Prize & university startup competitions",
        ],
        interest_tags: ["leadership", "business", "creative", "problem-solving", "communication"],
      },
    ];

    const careerIdBySlug = new Map<string, number>();
    for (const c of careersData) {
      const res = insertCareer.run(
        c.slug,
        c.title,
        c.category,
        c.short_description,
        c.day_to_day,
        JSON.stringify(c.required_skills),
        c.education_requirements,
        JSON.stringify(c.related_degree_slugs),
        JSON.stringify(c.potential_challenges),
        JSON.stringify(c.learning_starting_points),
        c.work_environment,
        JSON.stringify(c.learning_pathways),
        JSON.stringify(c.opportunities_to_explore),
        JSON.stringify(c.interest_tags)
      );
      careerIdBySlug.set(c.slug, Number(res.lastInsertRowid));
    }

    // 4. Seed Universities (with transparent verification status)
    const insertUni = db.prepare(`
      INSERT INTO universities (name, short_name, city, province, sector, website_url, verification_status, verification_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const universitiesData = [
      {
        name: "National University of Sciences and Technology",
        short_name: "NUST",
        city: "Islamabad",
        province: "Islamabad Capital Territory",
        sector: "Public",
        website_url: "https://nust.edu.pk",
        verification_status: "Reference Profile — Verify Entry Test (NET) Dates",
        verification_note:
          "Check official NUST UG admissions portal for current NET schedule, subject eligibility, and campus-specific offerings.",
      },
      {
        name: "FAST National University of Computer and Emerging Sciences",
        short_name: "FAST-NUCES",
        city: "Lahore / Islamabad / Karachi / Peshawar / Faisalabad",
        province: "Multi-Campus",
        sector: "Private",
        website_url: "https://www.nu.edu.pk",
        verification_status: "Reference Profile — Verify Campus Criteria",
        verification_note:
          "Confirm current merit formula (NU Test / SAT / NAT) and campus program availability on nu.edu.pk.",
      },
      {
        name: "Lahore University of Management Sciences",
        short_name: "LUMS",
        city: "Lahore",
        province: "Punjab",
        sector: "Private",
        website_url: "https://lums.edu.pk",
        verification_status: "Reference Profile — Verify Financial Aid & Deadlines",
        verification_note:
          "Confirm current LCAT/SAT requirements and National Outreach Programme (NOP) timelines on lums.edu.pk.",
      },
      {
        name: "COMSATS University Islamabad",
        short_name: "COMSATS",
        city: "Islamabad / Lahore / Wah / Abbottabad",
        province: "Multi-Campus",
        sector: "Public",
        website_url: "https://www.comsats.edu.pk",
        verification_status: "Reference Profile — Verify NTS NAT Criteria",
        verification_note:
          "Verify Fall/Spring admission deadlines and campus-specific degree accreditations via official COMSATS portal.",
      },
      {
        name: "University of Engineering and Technology Lahore",
        short_name: "UET Lahore",
        city: "Lahore",
        province: "Punjab",
        sector: "Public",
        website_url: "https://www.uet.edu.pk",
        verification_status: "Reference Profile — Verify ECAT Schedule",
        verification_note:
          "Verify ECAT dates, FSc/ICS eligibility rules, and PEC accreditation status on admission.uet.edu.pk.",
      },
      {
        name: "Institute of Business Administration Karachi",
        short_name: "IBA Karachi",
        city: "Karachi",
        province: "Sindh",
        sector: "Public",
        website_url: "https://www.iba.edu.pk",
        verification_status: "Reference Profile — Verify IBA Test Dates",
        verification_note:
          "Check official IBA Admissions website for Round 1/Round 2 entry test dates and financial aid deadlines.",
      },
      {
        name: "National College of Arts",
        short_name: "NCA",
        city: "Lahore / Rawalpindi",
        province: "Punjab",
        sector: "Public",
        website_url: "https://www.nca.edu.pk",
        verification_status: "Needs Verification — Check Studio Aptitude Test",
        verification_note:
          "Confirm drawing/aptitude test dates, portfolio guidelines, and seat allocations directly on nca.edu.pk.",
      },
    ];

    const uniIdByShort = new Map<string, number>();
    for (const u of universitiesData) {
      const res = insertUni.run(
        u.name,
        u.short_name,
        u.city,
        u.province,
        u.sector,
        u.website_url,
        u.verification_status,
        u.verification_note
      );
      uniIdByShort.set(u.short_name, Number(res.lastInsertRowid));
    }

    // 5. Seed Degrees
    const insertDegree = db.prepare(`
      INSERT INTO degrees (
        slug, name, field_of_study, duration_years, subjects_covered,
        typical_admission_requirements, related_career_slugs, skills_developed,
        verification_status, verification_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const degreesData = [
      {
        slug: "bs-computer-science",
        name: "BS Computer Science (BSCS)",
        field_of_study: "Computing & Information Technology",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Programming Fundamentals",
          "Object-Oriented Programming",
          "Data Structures & Algorithms",
          "Operating Systems",
          "Database Systems",
          "Artificial Intelligence Basics",
        ],
        typical_admission_requirements:
          "Intermediate (ICS, FSc Pre-Engineering, or equivalent; several universities also accept Pre-Medical students with deficiency math courses). Specific minimum percentages and entry tests vary by university — verify directly.",
        related_career_slugs: ["software-engineering", "data-analytics-bi", "electrical-embedded-engineering"],
        skills_developed: ["Software Engineering", "Algorithmic Thinking", "Databases", "System Design"],
        verification_status: "Reference Overview — Verify University Eligibility",
        verification_note:
          "Confirm NCEAC accreditation and whether FSc Pre-Medical deficiency math applies at your target university.",
        unis: ["NUST", "FAST-NUCES", "LUMS", "COMSATS", "IBA Karachi"],
      },
      {
        slug: "bs-software-engineering",
        name: "BS Software Engineering (BSSE)",
        field_of_study: "Computing & Software Systems",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Software Requirements Engineering",
          "Software Design & Architecture",
          "Web & Mobile Engineering",
          "Software Quality Assurance",
          "Database Systems",
          "Human-Computer Interaction",
        ],
        typical_admission_requirements:
          "Intermediate with Mathematics (ICS / FSc Pre-Engineering) or equivalent; verify university-specific entry test (NET, NU Test, NAT, ECAT) and cutoff rules.",
        related_career_slugs: ["software-engineering", "ui-ux-product-design", "entrepreneurship-product-management"],
        skills_developed: ["Team Software Delivery", "Software Testing", "System Architecture", "Product Lifecycle"],
        verification_status: "Reference Overview — Verify Accreditation (PEC/NCEAC)",
        verification_note: "Verify current semester curriculum and accreditation status with the university prospectus.",
        unis: ["NUST", "FAST-NUCES", "COMSATS", "UET Lahore"],
      },
      {
        slug: "bs-data-science",
        name: "BS Data Science",
        field_of_study: "Data, Mathematics & Computing",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Probability & Statistics",
          "Linear Algebra",
          "Python for Data Science",
          "Data Mining & Warehousing",
          "Machine Learning Foundations",
          "Data Visualization",
        ],
        typical_admission_requirements:
          "Intermediate (ICS / FSc Pre-Engineering / equivalent with Math). Verify individual university entry test and eligibility rules.",
        related_career_slugs: ["data-analytics-bi", "healthcare-biotech-informatics"],
        skills_developed: ["Statistical Modeling", "SQL & Python", "Data Storytelling", "Quantitative Reasoning"],
        verification_status: "Reference Overview — Verify Campus Availability",
        verification_note: "Not all campuses offer a standalone BS Data Science; check each university's latest catalog.",
        unis: ["FAST-NUCES", "NUST", "COMSATS", "LUMS"],
      },
      {
        slug: "bba-business-analytics",
        name: "BBA / BS Management & Business Analytics",
        field_of_study: "Business & Management",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Principles of Management",
          "Marketing Management",
          "Financial Accounting",
          "Business Statistics & Analytics",
          "Entrepreneurship",
          "Organizational Behavior",
        ],
        typical_admission_requirements:
          "Intermediate (FA, FSc, ICom, ICS, or A-Levels) meeting the university's minimum threshold and entry test/interview.",
        related_career_slugs: [
          "digital-marketing-growth",
          "entrepreneurship-product-management",
          "data-analytics-bi",
          "chartered-accountancy-fintech",
        ],
        skills_developed: ["Business Communication", "Market Analysis", "Financial Literacy", "Leadership"],
        verification_status: "Reference Overview — Verify Exact Track Names",
        verification_note: "Track specializations (Finance, Marketing, Analytics) are usually chosen in Years 3-4.",
        unis: ["IBA Karachi", "LUMS", "NUST", "COMSATS"],
      },
      {
        slug: "bs-accounting-finance",
        name: "BS Accounting & Finance (BSAF)",
        field_of_study: "Finance & Accounting",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Financial Accounting",
          "Cost & Management Accounting",
          "Corporate Finance",
          "Auditing & Assurance",
          "Taxation",
          "Financial Econometrics",
        ],
        typical_admission_requirements:
          "Intermediate (ICom, FSc, ICS, FA, or A-Levels) meeting university minimum criteria and admissions test.",
        related_career_slugs: ["chartered-accountancy-fintech", "data-analytics-bi"],
        skills_developed: ["Financial Reporting", "Valuation Basics", "Audit Reasoning", "Excel Modeling"],
        verification_status: "Reference Overview — Verify ICAP/ACCA Exemptions",
        verification_note: "Check with each university and ICAP/ACCA directly regarding current paper exemptions.",
        unis: ["IBA Karachi", "LUMS", "NUST", "COMSATS"],
      },
      {
        slug: "bdes-communication-design",
        name: "B.Des / BFA Communication & Visual Design",
        field_of_study: "Design & Creative Arts",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Typography & Layout",
          "Color Theory & Visual Systems",
          "Digital Illustration",
          "User Interface & Interaction Basics",
          "Brand Identity Design",
          "Design Critique & Studio Practice",
        ],
        typical_admission_requirements:
          "Intermediate (any stream) plus drawing/creative aptitude test and portfolio interview depending on the institution.",
        related_career_slugs: ["ui-ux-product-design", "digital-marketing-growth"],
        skills_developed: ["Visual Storytelling", "Creative Critique", "Prototyping", "Brand Design"],
        verification_status: "Needs Verification — Confirm Aptitude Test Format",
        verification_note: "Studio test requirements and seat quotas change yearly; confirm directly on the official portal.",
        unis: ["NCA", "NUST", "COMSATS"],
      },
      {
        slug: "bs-electrical-engineering",
        name: "BE / BS Electrical Engineering",
        field_of_study: "Engineering & Hardware",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Linear Circuit Analysis",
          "Digital Logic Design",
          "Signals & Systems",
          "Microprocessors & Embedded Systems",
          "Control Systems",
          "Power Electronics",
        ],
        typical_admission_requirements:
          "FSc Pre-Engineering (or equivalent A-Levels with Math, Physics, Chemistry) and engineering entry test (e.g. ECAT/NET). Verify PEC rules.",
        related_career_slugs: ["electrical-embedded-engineering", "software-engineering"],
        skills_developed: ["Hardware Prototyping", "Embedded C", "Analytical Math", "Systems Debugging"],
        verification_status: "Reference Overview — Verify PEC Accreditation",
        verification_note: "Always confirm PEC (Pakistan Engineering Council) accreditation for the specific intake.",
        unis: ["UET Lahore", "NUST", "FAST-NUCES", "COMSATS"],
      },
      {
        slug: "bs-biotechnology",
        name: "BS Biotechnology / Bioinformatics",
        field_of_study: "Life Sciences & Health Technology",
        duration_years: "4 Years (8 Semesters)",
        subjects_covered: [
          "Cell & Molecular Biology",
          "Genetics",
          "Biochemistry",
          "Microbiology",
          "Bioinformatics Basics",
          "Research Methodology",
        ],
        typical_admission_requirements:
          "FSc Pre-Medical (or equivalent) meeting university admission criteria; verify exact subject requirements per institution.",
        related_career_slugs: ["healthcare-biotech-informatics"],
        skills_developed: ["Laboratory Technique", "Scientific Analysis", "Research Writing", "Biological Data Interpretation"],
        verification_status: "Needs Verification — Confirm Campus Labs & Intake",
        verification_note: "Check university websites for whether Biotechnology or Bioinformatics is offered at your preferred campus.",
        unis: ["NUST", "COMSATS"],
      },
    ];

    const insertUniDegree = db.prepare(`
      INSERT INTO university_degrees (university_id, degree_id, notes, verification_status)
      VALUES (?, ?, ?, ?)
    `);

    for (const d of degreesData) {
      const res = insertDegree.run(
        d.slug,
        d.name,
        d.field_of_study,
        d.duration_years,
        JSON.stringify(d.subjects_covered),
        d.typical_admission_requirements,
        JSON.stringify(d.related_career_slugs),
        JSON.stringify(d.skills_developed),
        d.verification_status,
        d.verification_note
      );
      const degId = Number(res.lastInsertRowid);
      for (const uniShort of d.unis) {
        const uid = uniIdByShort.get(uniShort);
        if (uid) {
          insertUniDegree.run(
            uid,
            degId,
            "Verify exact campus availability and latest prospectus.",
            "Needs Verification"
          );
        }
      }
    }

    // 6. Seed Demo Counsellor Profiles & Availability
    const insertCounsellorProfile = db.prepare(`
      INSERT INTO counsellor_profiles (
        user_id, display_name, avatar_initials, bio, qualifications, years_experience,
        specializations, languages, consultation_formats, pricing_pkr, is_demo, verification_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertCounsellorProfile.run(
      counsellor1Id,
      "Sana Mahmood (Demo Profile)",
      "SM",
      "Sample counsellor profile illustrating how Intermediate students can discuss degree selection, FSc/ICS transitions, and scholarship readiness. Replace with verified counsellor credentials before production launch.",
      "Demo Placeholder — Sample M.Ed Career Guidance & University Advising Profile",
      6,
      JSON.stringify(["Intermediate Degree Selection", "FSc to Tech/Business Transitions", "Scholarship Planning"]),
      JSON.stringify(["English", "Urdu"]),
      JSON.stringify(["Video Call (30 min)", "Structured Chat Review"]),
      "Free Demo Session",
      1,
      "demo"
    );

    insertCounsellorProfile.run(
      counsellor2Id,
      "Bilal Qureshi (Demo Profile)",
      "BQ",
      "Sample STEM and Computing mentor profile illustrating portfolio planning, skill gap feedback, and university computing pathway exploration. Clearly labelled demo profile.",
      "Demo Placeholder — Sample BSCS / Engineering Industry Mentorship Profile",
      5,
      JSON.stringify(["Software & Data Careers", "Portfolio & Testing Lab Review", "Engineering vs CS Decisions"]),
      JSON.stringify(["English", "Urdu", "Punjabi"]),
      JSON.stringify(["Video Call (30 min)", "Audio Call (20 min)"]),
      "PKR 0 (Demo Mode)",
      1,
      "demo"
    );

    const insertSlot = db.prepare(`
      INSERT INTO counsellor_availability (counsellor_id, day_of_week, start_time, end_time, slot_label)
      VALUES (?, ?, ?, ?, ?)
    `);

    const slots = [
      [counsellor1Id, "Monday", "16:00", "16:30", "Mon 4:00 PM - 4:30 PM PKT"],
      [counsellor1Id, "Wednesday", "17:00", "17:30", "Wed 5:00 PM - 5:30 PM PKT"],
      [counsellor1Id, "Saturday", "11:00", "11:30", "Sat 11:00 AM - 11:30 AM PKT"],
      [counsellor2Id, "Tuesday", "18:00", "18:30", "Tue 6:00 PM - 6:30 PM PKT"],
      [counsellor2Id, "Thursday", "19:00", "19:30", "Thu 7:00 PM - 7:30 PM PKT"],
      [counsellor2Id, "Saturday", "15:00", "15:30", "Sat 3:00 PM - 3:30 PM PKT"],
    ] as const;

    for (const s of slots) {
      insertSlot.run(s[0], s[1], s[2], s[3], s[4]);
    }

    // 7. Seed Career Testing Lab Challenges (All 5 Categories)
    const insertChallenge = db.prepare(`
      INSERT INTO career_challenges (
        slug, title, category, difficulty, estimated_minutes, instructions,
        interactive_prompt_json, related_career_slugs
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const challenges = [
      {
        slug: "programming-merit-logic",
        title: "Build & Debug a University Merit Calculator Logic",
        category: "Programming",
        difficulty: "Beginner",
        estimated_minutes: 12,
        instructions:
          "Read the scenario below, spot the logic bug in the merit calculation rule, and write your corrected step-by-step pseudocode or JavaScript logic.",
        interactive_prompt_json: {
          scenario:
            "A student enters Matric (10%), Intermediate Part-1 (40%), and Entry Test (50%). Someone wrote: merit = matric * 0.1 + inter * 0.5 + test * 0.4, and forgot to check if scores exceed 100%.",
          tasks: [
            {
              key: "bug_spotted",
              label: "1. What is wrong with the formula or validation above?",
              type: "textarea",
              placeholder: "Describe the weight mismatch and missing boundary check...",
            },
            {
              key: "fixed_code",
              label: "2. Write your corrected formula or short function (pseudocode or JS):",
              type: "textarea",
              placeholder: "function calculateMerit(matricPct, interPct, testPct) { ... }",
            },
            {
              key: "test_case",
              label: "3. Calculate the result for Matric=85, Inter=80, Test=76:",
              type: "text",
              placeholder: "e.g., 78.5%",
            },
          ],
        },
        related_career_slugs: ["software-engineering", "electrical-embedded-engineering"],
      },
      {
        slug: "design-tech-fair-poster",
        title: "Design Decision Lab: Student Career Fair Poster",
        category: "Graphic Design",
        difficulty: "Beginner",
        estimated_minutes: 10,
        instructions:
          "Great design is about visual hierarchy and clarity, not just decoration. Configure a poster layout below, preview it live, and explain your typography and color choices.",
        interactive_prompt_json: {
          scenario:
            "Your college is hosting an Intermediate Career Exploration Fair next Saturday at 10 AM in Main Auditorium. Choose a palette, headline hierarchy, and explain why it helps busy students read the poster in 3 seconds.",
          tasks: [
            {
              key: "palette_choice",
              label: "1. Choose the strongest readable palette for an academic-tech poster:",
              type: "select",
              options: [
                "Deep Navy (#172554) background + White text + Violet (#7C3AED) CTA accent",
                "Neon Yellow background + Light Pink text + 6 random accent colors",
                "Pure White background + Midnight Navy (#111827) headings + Soft Lavender highlight card",
              ],
            },
            {
              key: "headline_text",
              label: "2. Write a clear 6-word main headline for the poster:",
              type: "text",
              placeholder: "Discover Your Degree & Career Path",
            },
            {
              key: "hierarchy_notes",
              label: "3. Explain what should be biggest, second-biggest, and smallest on the poster:",
              type: "textarea",
              placeholder: "1. Main headline, 2. Date/Location badge, 3. Registration QR/link...",
            },
          ],
        },
        related_career_slugs: ["ui-ux-product-design", "digital-marketing-growth"],
      },
      {
        slug: "marketing-campus-launch",
        title: "Launch a Peer Study Notes Platform on Campus",
        category: "Marketing",
        difficulty: "Beginner",
        estimated_minutes: 12,
        instructions:
          "Identify a specific student audience, craft a clear value message, and select realistic channels to get your first 100 Intermediate student signups without paid ads.",
        interactive_prompt_json: {
          scenario:
            "You built a free folder of solved FSc Physics & Math past-paper summaries. Now you need Intermediate students in your city to discover and trust it.",
          tasks: [
            {
              key: "target_audience",
              label: "1. Define your primary audience specifically:",
              type: "text",
              placeholder: "e.g., FSc Part-1 students preparing for board numericals in Lahore",
            },
            {
              key: "hook_message",
              label: "2. Write one crisp WhatsApp/Instagram caption (2-3 lines) that avoids clickbait:",
              type: "textarea",
              placeholder: "Struggling with Physics Ch 3 numericals? Here is a 5-page worked summary...",
            },
            {
              key: "channel_plan",
              label: "3. Pick 2 zero-budget distribution channels and explain how you'll measure success:",
              type: "textarea",
              placeholder: "Channel 1..., Channel 2..., Success metric: ...",
            },
          ],
        },
        related_career_slugs: ["digital-marketing-growth", "entrepreneurship-product-management"],
      },
      {
        slug: "entrepreneurship-commute-mvp",
        title: "Problem-to-MVP Lab: Student Commute & Textbook Exchange",
        category: "Entrepreneurship",
        difficulty: "Beginner",
        estimated_minutes: 15,
        instructions:
          "Practice thinking like a founder: pick a real everyday student friction point, validate who hurts most, and design the smallest testable Minimum Viable Product (MVP) you could test in 1 week.",
        interactive_prompt_json: {
          scenario:
            "Every year, Intermediate students buy expensive reference books and academy guides that sit unused after board exams, while incoming students struggle to afford them.",
          tasks: [
            {
              key: "problem_statement",
              label: "1. State the exact problem and who experiences it most:",
              type: "textarea",
              placeholder: "Incoming FSc/ICS students spend heavily on guides while seniors...",
            },
            {
              key: "mvp_description",
              label: "2. Describe an MVP you can test this week WITHOUT building a full mobile app:",
              type: "textarea",
              placeholder: "e.g., A verified Google Form + college noticeboard pickup desk...",
            },
            {
              key: "validation_metric",
              label: "3. What single signal would prove students actually want this?",
              type: "text",
              placeholder: "e.g., 20 completed book handovers in 7 days",
            },
          ],
        },
        related_career_slugs: ["entrepreneurship-product-management", "ui-ux-product-design"],
      },
      {
        slug: "data-analysis-scholarship-dataset",
        title: "Explore a Sample Student Interest & Scholarship Dataset",
        category: "Data Analysis",
        difficulty: "Beginner",
        estimated_minutes: 12,
        instructions:
          "Inspect the mini dataset table below and answer the analytical questions carefully. Notice missing values and patterns just like real-world data analysts do.",
        interactive_prompt_json: {
          dataset: [
            { student: "S1", stream: "ICS", math_score: 88, applied_scholarship: "Yes", completed_project: "Yes" },
            { student: "S2", stream: "FSc Pre-Eng", math_score: 79, applied_scholarship: "No", completed_project: "Yes" },
            { student: "S3", stream: "ICom", math_score: 72, applied_scholarship: "Yes", completed_project: "No" },
            { student: "S4", stream: "FSc Pre-Med", math_score: 84, applied_scholarship: "Yes", completed_project: "Yes" },
            { student: "S5", stream: "ICS", math_score: 65, applied_scholarship: "No", completed_project: "No" },
            { student: "S6", stream: "FSc Pre-Eng", math_score: 91, applied_scholarship: "Yes", completed_project: "Yes" },
          ],
          tasks: [
            {
              key: "avg_math",
              label: "1. What is the average Math score of students who applied for a scholarship (S1, S3, S4, S6)?",
              type: "text",
              placeholder: "Show calculation or final number...",
            },
            {
              key: "pattern_observation",
              label: "2. What pattern do you notice between 'completed_project' and 'applied_scholarship'?",
              type: "textarea",
              placeholder: "Compare the two columns and note sample-size limitations...",
            },
            {
              key: "next_question",
              label: "3. What extra column would you collect next to make better decisions?",
              type: "text",
              placeholder: "e.g., Awareness of deadlines, city, or household income bracket...",
            },
          ],
        },
        related_career_slugs: ["data-analytics-bi", "chartered-accountancy-fintech"],
      },
    ];

    for (const ch of challenges) {
      insertChallenge.run(
        ch.slug,
        ch.title,
        ch.category,
        ch.difficulty,
        ch.estimated_minutes,
        ch.instructions,
        JSON.stringify(ch.interactive_prompt_json),
        JSON.stringify(ch.related_career_slugs)
      );
    }

    // 8. Seed Opportunities (Clearly labelled Demo/Reference Listings + 1 expired record to test active filtering)
    const insertOpp = db.prepare(`
      INSERT INTO opportunities (
        slug, title, organization, category, description, eligibility,
        education_level, location, work_mode, deadline, official_url,
        is_demo, verification_status, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const opportunities = [
      {
        slug: "hec-need-merit-scholarships-ref",
        title: "HEC Undergraduate Scholarships Portal (Reference Listing)",
        organization: "Higher Education Commission (HEC) Pakistan",
        category: "Scholarships",
        description:
          "Central official portal for Pakistani undergraduate scholarship schemes (including need-based, Ehsaas/USP, and regional scholarship calls). Check active cycles directly on HEC.",
        eligibility: "Pakistani citizens applying to or enrolled in HEC-recognized public universities.",
        education_level: "Intermediate / Undergraduate",
        location: "Nationwide (Pakistan)",
        work_mode: "Onsite",
        deadline: "2027-06-30",
        official_url: "https://www.hec.gov.pk",
        is_demo: 1,
        verification_status: "Official Portal Reference — Verify Current Cycle & Deadline",
      },
      {
        slug: "digiskills-training-program",
        title: "DigiSkills.pk Free Digital & Freelancing Courses",
        organization: "Ignite / Virtual University of Pakistan",
        category: "Training Programs",
        description:
          "Free government-backed online training batches covering Graphic Design, Digital Marketing, Data Analytics, Freelancing, and WordPress for Pakistani youth.",
        eligibility: "Open to Pakistani students and youth across all provinces with basic internet access.",
        education_level: "Matric / Intermediate / Undergraduate",
        location: "Pakistan (Online)",
        work_mode: "Remote",
        deadline: "2027-03-15",
        official_url: "https://digiskills.pk",
        is_demo: 1,
        verification_status: "Official Portal Reference — Verify Batch Enrollment Dates",
      },
      {
        slug: "lums-nop-reference",
        title: "LUMS National Outreach Programme (NOP) Reference",
        organization: "Lahore University of Management Sciences",
        category: "Scholarships",
        description:
          "Full-tuition outreach pathway supporting talented Intermediate students from diverse financial backgrounds to prepare for and apply to LUMS undergraduate degrees.",
        eligibility: "High-achieving Matric / Intermediate Part-1 students demonstrating financial need.",
        education_level: "Intermediate (Part 1 / Part 2)",
        location: "Lahore, Punjab (Open Nationwide)",
        work_mode: "Onsite",
        deadline: "2027-02-28",
        official_url: "https://nop.lums.edu.pk",
        is_demo: 1,
        verification_status: "Official Portal Reference — Verify Annual Application Window",
      },
      {
        slug: "nic-pakistan-youth-startup-ref",
        title: "National Incubation Center (NIC) Student Innovation Programs",
        organization: "Ignite & National Incubation Centers Pakistan",
        category: "Student Development",
        description:
          "Entrepreneurship workshops, campus hackathons, and early-stage startup cohorts hosted across Islamabad, Lahore, Karachi, Peshawar, Quetta, and Hyderabad.",
        eligibility: "Students and early-stage founders with a problem-solving prototype or idea.",
        education_level: "Intermediate / Undergraduate",
        location: "Major Cities across Pakistan",
        work_mode: "Hybrid",
        deadline: "2027-05-20",
        official_url: "https://ignite.org.pk",
        is_demo: 1,
        verification_status: "Demo / Reference Listing — Check City Cohort Dates",
      },
      {
        slug: "coursera-financial-aid-tracks",
        title: "Google & Meta Beginner Career Certificates (Financial Aid)",
        organization: "Coursera Financial Aid",
        category: "Online Learning",
        description:
          "Self-paced beginner certificates in Data Analytics, UX Design, IT Support, and Digital Marketing with financial aid applications available for students.",
        eligibility: "Students aged 16+ globally with an internet connection.",
        education_level: "Intermediate / Undergraduate",
        location: "Global (Remote)",
        work_mode: "Remote",
        deadline: "2027-12-31",
        official_url: "https://www.coursera.org",
        is_demo: 1,
        verification_status: "Reference Listing — Verify Financial Aid Terms",
      },
      {
        slug: "demo-summer-tech-shadow-internship",
        title: "Beginner Tech & Product Shadowing Track (Demo Listing)",
        organization: "MANZIVO Partner Network (Demo)",
        category: "Internships",
        description:
          "Illustrative demo listing showing how verified Pakistani software houses and startups can post 4-week summer shadowing internships for Intermediate & first-year students.",
        eligibility: "Students who completed at least 2 Career Testing Lab challenges.",
        education_level: "Intermediate / Gap Year",
        location: "Lahore / Remote",
        work_mode: "Hybrid",
        deadline: "2027-04-30",
        official_url: "https://manzivo.example.org/demo-internship",
        is_demo: 1,
        verification_status: "Demo Listing — Illustrative Sample Only",
      },
      {
        slug: "demo-national-stem-ideathon",
        title: "Pakistan Youth STEM & Design Ideathon (Demo Listing)",
        organization: "MANZIVO Youth Lab (Demo)",
        category: "Competitions",
        description:
          "Illustrative demo listing for a team problem-solving competition where Intermediate students pitch solutions in education, climate, or local commerce.",
        eligibility: "Teams of 2-4 students aged 16-19 enrolled in Pakistani colleges.",
        education_level: "Intermediate",
        location: "Islamabad / Online Finals",
        work_mode: "Hybrid",
        deadline: "2027-03-25",
        official_url: "https://manzivo.example.org/demo-ideathon",
        is_demo: 1,
        verification_status: "Demo Listing — Illustrative Sample Only",
      },
      {
        slug: "expired-archive-sample-2025",
        title: "Archive Sample Opportunity (Expired — Hidden From Active Feed)",
        organization: "Archive Test",
        category: "Competitions",
        description: "Used to verify expired opportunities are automatically excluded from active listings.",
        eligibility: "N/A",
        education_level: "Intermediate",
        location: "Pakistan",
        work_mode: "Remote",
        deadline: "2025-01-15",
        official_url: "https://example.org",
        is_demo: 1,
        verification_status: "Expired Archive",
      },
    ];

    for (const o of opportunities) {
      insertOpp.run(
        o.slug,
        o.title,
        o.organization,
        o.category,
        o.description,
        o.eligibility,
        o.education_level,
        o.location,
        o.work_mode,
        o.deadline,
        o.official_url,
        o.is_demo,
        o.verification_status,
        1
      );
    }

    // 9. Seed Initial Sample Assessment, Recommendations, Saved Career, Roadmap, and Testing Lab Activity for Demo Student
    const assessmentSummary = {
      interest_patterns: [
        { category: "Technology & Building", score: 86 },
        { category: "Analytical Problem-Solving", score: 82 },
        { category: "Visual & Product Design", score: 68 },
        { category: "Business & Communication", score: 58 },
      ],
      possible_strengths: [
        "Structured logical thinking",
        "Curiosity about how digital tools work",
        "Clear written reflection",
      ],
      categories_to_explore: ["Technology", "Data & Analytics", "Design & Creative"],
      note: "Self-reflection exploration snapshot — not a clinical psychological test or guaranteed career outcome.",
    };

    const assessRes = db
      .prepare(
        `INSERT INTO assessments (user_id, title, summary_json, is_self_reflection_ack) VALUES (?, ?, ?, 1)`
      )
      .run(studentId, "Initial Intermediate Self-Reflection", JSON.stringify(assessmentSummary));
    const assessmentId = Number(assessRes.lastInsertRowid);

    const seId = careerIdBySlug.get("software-engineering")!;
    const daId = careerIdBySlug.get("data-analytics-bi")!;
    const uxId = careerIdBySlug.get("ui-ux-product-design")!;

    const insertRec = db.prepare(`
      INSERT INTO career_recommendations (user_id, assessment_id, career_id, match_score, explanation)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertRec.run(
      studentId,
      assessmentId,
      seId,
      88,
      "Matches your strong interest in Mathematics, Computer Science, and building practical digital solutions."
    );
    insertRec.run(
      studentId,
      assessmentId,
      daId,
      81,
      "Aligns with your analytical problem-solving preferences and comfort working with structured numbers."
    );
    insertRec.run(
      studentId,
      assessmentId,
      uxId,
      72,
      "Combines your interest in technology with visual product design and user empathy."
    );

    db.prepare(`INSERT INTO saved_careers (user_id, career_id) VALUES (?, ?)`).run(studentId, seId);
    db.prepare(`INSERT INTO saved_careers (user_id, career_id) VALUES (?, ?)`).run(studentId, daId);

    // Seed initial Skill Profiles for Software Engineering
    const insertSkill = db.prepare(`
      INSERT INTO skill_profiles (user_id, career_id, skill_name, category, level, self_reported_progress)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertSkill.run(studentId, seId, "Web Fundamentals (HTML, CSS, JavaScript)", "Technical Foundations", "learning", 55);
    insertSkill.run(studentId, seId, "Programming Logic & Problem Solving", "Core Thinking", "learning", 60);
    insertSkill.run(studentId, seId, "Clear Written Communication", "Professional Skills", "confident", 85);
    insertSkill.run(studentId, seId, "Version Control (Git)", "Developer Tools", "missing", 15);
    insertSkill.run(studentId, seId, "Database Basics (SQL)", "Data & Backend", "missing", 10);

    // Seed Personalized Roadmap for Software Engineering
    const roadmapRes = db
      .prepare(
        `INSERT INTO career_roadmaps (user_id, career_id, title, target_completion_date) VALUES (?, ?, ?, ?)`
      )
      .run(studentId, seId, "Software Engineering Exploration Roadmap", "2027-06-01");
    const roadmapId = Number(roadmapRes.lastInsertRowid);

    const insertTask = db.prepare(`
      INSERT INTO roadmap_tasks (roadmap_id, stage_number, stage_name, title, description, suggested_resource, status, target_date, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const sampleTasks = [
      [1, "Understand the career", "Read day-in-the-life & compare BSCS vs BSSE", "Review what software engineers actually do daily and compare BSCS vs BSSE in Degree Finder.", "MANZIVO Degree Finder", "done", "2026-12-15", 1],
      [2, "Learn foundational skills", "Complete basic JavaScript & Git fundamentals", "Practice loops, functions, and creating your first Git repository.", "freeCodeCamp / DigiSkills", "in_progress", "2027-01-15", 2],
      [3, "Complete beginner projects", "Build an Intermediate Merit Calculator web page", "Create a clean calculator using HTML, CSS, and JS and test edge cases.", "MANZIVO Testing Lab", "todo", "2027-02-01", 3],
      [4, "Build a portfolio", "Publish 2 documented projects on GitHub", "Write clear READMEs explaining the problem each project solves.", "GitHub Student Guide", "todo", "2027-03-01", 4],
      [5, "Explore relevant courses", "Audit CS50x Weeks 0-3 alongside college", "Strengthen problem solving without overloading board exam prep.", "CS50x OpenCourseWare", "todo", "2027-04-01", 5],
      [6, "Find internships or opportunities", "Apply to 2 beginner student workshops or scholarships", "Track applications in MANZIVO Opportunity Finder.", "MANZIVO Opportunity Finder", "todo", "2027-05-01", 6],
      [7, "Prepare for university or professional pathways", "Shortlist 3 Pakistani universities & verify entry test dates", "Confirm NET / NU Test / NAT dates directly on official portals.", "Official University Portals", "todo", "2027-05-25", 7],
    ] as const;

    for (const t of sampleTasks) {
      insertTask.run(roadmapId, t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7]);
    }

    // Seed 1 sample pending appointment for demo counsellor flow testing
    db.prepare(`
      INSERT INTO appointments (student_id, counsellor_id, availability_id, slot_date, slot_time, consultation_type, student_concern, status)
      VALUES (?, ?, 1, '2026-12-14', '4:00 PM - 4:30 PM PKT', 'Video Call (30 min)', 'Choosing between BS Software Engineering and BS Data Science after FSc, and checking NUST/FAST scholarship pathways.', 'pending')
    `).run(studentId, counsellor1Id);

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
