import type { DatabaseSync } from "node:sqlite";
import { safeJsonParse } from "./db";

export interface CareerDTO {
  id: number;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  day_to_day: string;
  required_skills: string[];
  education_requirements: string;
  related_degree_slugs: string[];
  potential_challenges: string[];
  learning_starting_points: string[];
  work_environment: string;
  learning_pathways: string[];
  opportunities_to_explore: string[];
  interest_tags: string[];
}

export function parseCareerRow(row: Record<string, unknown>): CareerDTO {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    short_description: String(row.short_description),
    day_to_day: String(row.day_to_day),
    required_skills: safeJsonParse<string[]>(row.required_skills, []),
    education_requirements: String(row.education_requirements),
    related_degree_slugs: safeJsonParse<string[]>(row.related_degree_slugs, []),
    potential_challenges: safeJsonParse<string[]>(row.potential_challenges, []),
    learning_starting_points: safeJsonParse<string[]>(row.learning_starting_points, []),
    work_environment: String(row.work_environment),
    learning_pathways: safeJsonParse<string[]>(row.learning_pathways, []),
    opportunities_to_explore: safeJsonParse<string[]>(row.opportunities_to_explore, []),
    interest_tags: safeJsonParse<string[]>(row.interest_tags, []),
  };
}

export interface AssessmentQuestion {
  key: string;
  category: string;
  question: string;
  options: { label: string; value: string; tags: string[] }[];
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    key: "favorite_subject_cluster",
    category: "Favorite Subjects",
    question: "Which subject group feels most engaging to you during Intermediate studies?",
    options: [
      { label: "Mathematics, Computer Science & Logic", value: "math_cs", tags: ["technology", "problem-solving", "logic", "data", "math"] },
      { label: "Physics & How Machines/Electronics Work", value: "physics_hw", tags: ["engineering", "physics", "hardware", "problem-solving"] },
      { label: "Biology, Chemistry & Life Sciences", value: "bio_chem", tags: ["biology", "healthcare", "science", "research"] },
      { label: "Accounting, Commerce & Economics", value: "commerce", tags: ["finance", "business", "math", "structured"] },
      { label: "Arts, Writing, Design & Media", value: "arts_media", tags: ["creative", "design", "visual", "communication"] },
    ],
  },
  {
    key: "enjoyed_activities",
    category: "Activities You Enjoy",
    question: "If you had a free weekend to build or explore something, what sounds most appealing?",
    options: [
      { label: "Building a small website, game, or automation script", value: "build_software", tags: ["technology", "building", "logic"] },
      { label: "Organizing survey numbers into charts to spot trends", value: "analyze_data", tags: ["data", "research", "math"] },
      { label: "Designing a poster, app screen, or visual brand", value: "design_visuals", tags: ["creative", "design", "visual"] },
      { label: "Planning an event, campaign, or pitching a mini business idea", value: "launch_idea", tags: ["leadership", "business", "communication", "persuasion"] },
      { label: "Investigating health, science, or hands-on lab questions", value: "explore_science", tags: ["biology", "healthcare", "research", "hardware"] },
    ],
  },
  {
    key: "problem_solving_style",
    category: "Problem-Solving Preferences",
    question: "How do you prefer to solve a tough problem?",
    options: [
      { label: "Break it into step-by-step rules and test each part", value: "systematic", tags: ["logic", "technology", "engineering", "structured"] },
      { label: "Look at evidence, spreadsheets, or research papers first", value: "evidence", tags: ["data", "research", "science", "finance"] },
      { label: "Sketch visual ideas and think from the user's perspective", value: "human_visual", tags: ["design", "empathy", "creative"] },
      { label: "Talk to people, align a team, and try a fast real-world test", value: "collaborative_test", tags: ["leadership", "communication", "business"] },
    ],
  },
  {
    key: "creative_interest",
    category: "Creative Interests",
    question: "What kind of creativity feels most natural to you?",
    options: [
      { label: "Visual storytelling, layout, colors, and digital aesthetics", value: "visual_design", tags: ["design", "visual", "creative"] },
      { label: "Writing persuasive messages, campaigns, or content", value: "copy_story", tags: ["communication", "persuasion", "creative"] },
      { label: "Inventing technical solutions or clever product features", value: "technical_invention", tags: ["building", "technology", "engineering", "leadership"] },
      { label: "I prefer structured accuracy over open-ended creative work", value: "structured_precision", tags: ["structured", "finance", "data", "science"] },
    ],
  },
  {
    key: "technology_interest",
    category: "Technology Interests",
    question: "How comfortable are you working deeply with technology tools?",
    options: [
      { label: "Very interested — I want to write code or build tech systems", value: "code_systems", tags: ["technology", "building", "logic", "hardware"] },
      { label: "Interested in using software for data, design, or marketing", value: "applied_tech", tags: ["data", "design", "communication", "finance"] },
      { label: "Interested when tech supports science, healthcare, or business", value: "domain_tech", tags: ["healthcare", "biology", "business", "leadership"] },
    ],
  },
  {
    key: "communication_teamwork",
    category: "Communication & Teamwork",
    question: "Which team role fits you best in a college group project?",
    options: [
      { label: "The builder who gets the technical or analytical piece working", value: "builder", tags: ["technology", "data", "engineering", "logic"] },
      { label: "The organizer who coordinates people and keeps goals clear", value: "coordinator", tags: ["leadership", "business", "structured"] },
      { label: "The presenter/designer who makes the work clear and compelling", value: "presenter", tags: ["communication", "design", "persuasion", "empathy"] },
      { label: "The researcher who checks facts, precision, and evidence", value: "researcher", tags: ["research", "science", "finance", "healthcare"] },
    ],
  },
  {
    key: "work_environment",
    category: "Preferred Working Environment",
    question: "What kind of day-to-day environment energizes you most?",
    options: [
      { label: "Tech teams, startups, or flexible remote digital work", value: "tech_remote", tags: ["technology", "design", "data", "building"] },
      { label: "Structured corporate, banking, or advisory offices", value: "corporate_structured", tags: ["finance", "structured", "business"] },
      { label: "Labs, hospitals, engineering workshops, or field sites", value: "lab_field", tags: ["biology", "healthcare", "hardware", "engineering", "science"] },
      { label: "Dynamic creative agencies or fast-moving venture teams", value: "agency_venture", tags: ["creative", "communication", "leadership", "persuasion"] },
    ],
  },
  {
    key: "personal_goals",
    category: "Personal Goals",
    question: "What matters most to you in your next 4–5 years of study and early work?",
    options: [
      { label: "Building practical digital skills I can apply early in projects", value: "practical_skills", tags: ["technology", "design", "data", "building"] },
      { label: "Earning a respected professional or engineering credential", value: "formal_credential", tags: ["engineering", "finance", "healthcare", "structured"] },
      { label: "Leading ideas, communicating with people, or launching ventures", value: "impact_leadership", tags: ["leadership", "business", "communication", "persuasion"] },
      { label: "Contributing to science, health, or evidence-based research", value: "science_impact", tags: ["science", "biology", "research", "healthcare"] },
    ],
  },
];

export function computeAssessmentAndRecommendations(
  db: DatabaseSync,
  userId: number,
  answers: Array<{ question_key: string; answer_value: string }>
) {
  const selectedTags: string[] = [];
  const answerRecords: Array<{
    question_key: string;
    question_text: string;
    answer_value: string;
    category: string;
  }> = [];

  for (const q of ASSESSMENT_QUESTIONS) {
    const provided = answers.find((a) => a.question_key === q.key);
    if (!provided) continue;
    const matchedOpt = q.options.find((o) => o.value === provided.answer_value);
    if (matchedOpt) {
      selectedTags.push(...matchedOpt.tags);
      answerRecords.push({
        question_key: q.key,
        question_text: q.question,
        answer_value: matchedOpt.label,
        category: q.category,
      });
    }
  }

  // Also lightly incorporate student profile favorite subjects & interests
  const profileRow = db
    .prepare("SELECT favorite_subjects, interests FROM student_profiles WHERE user_id = ?")
    .get(userId) as { favorite_subjects?: string; interests?: string } | undefined;

  if (profileRow) {
    const favs = safeJsonParse<string[]>(profileRow.favorite_subjects, []).join(" ").toLowerCase();
    const ints = safeJsonParse<string[]>(profileRow.interests, []).join(" ").toLowerCase();
    const combined = `${favs} ${ints}`;
    if (combined.includes("math") || combined.includes("computer")) selectedTags.push("technology", "data", "logic");
    if (combined.includes("physics")) selectedTags.push("engineering", "hardware", "physics");
    if (combined.includes("bio") || combined.includes("chem")) selectedTags.push("biology", "healthcare", "science");
    if (combined.includes("design") || combined.includes("art")) selectedTags.push("design", "creative", "visual");
    if (combined.includes("business") || combined.includes("account")) selectedTags.push("business", "finance");
  }

  const tagFrequency = new Map<string, number>();
  for (const tag of selectedTags) {
    tagFrequency.set(tag, (tagFrequency.get(tag) || 0) + 1);
  }

  const careerRows = db
    .prepare("SELECT * FROM careers WHERE is_active = 1")
    .all() as Record<string, unknown>[];
  const careers = careerRows.map(parseCareerRow);

  const scoredCareers = careers
    .map((career) => {
      let overlap = 0;
      const matchedReasons: string[] = [];
      for (const tag of career.interest_tags) {
        const freq = tagFrequency.get(tag) || 0;
        if (freq > 0) {
          overlap += freq;
          matchedReasons.push(tag);
        }
      }
      const maxPossible = Math.max(career.interest_tags.length * 2, 1);
      const rawPct = Math.round(52 + Math.min(43, (overlap / maxPossible) * 58));
      const reasonText =
        matchedReasons.length > 0
          ? `Explores patterns around ${matchedReasons.slice(0, 3).join(", ")} reflected in your answers and subjects.`
          : `Included as an adjacent option to broaden your perspective alongside your main interests.`;
      return {
        career,
        match_score: rawPct,
        explanation: `${reasonText} This is an exploration suggestion, not a fixed prediction.`,
      };
    })
    .sort((a, b) => b.match_score - a.match_score);

  const interestBuckets = [
    {
      category: "Technology & Building",
      score: Math.min(95, 40 + ((tagFrequency.get("technology") || 0) + (tagFrequency.get("building") || 0) + (tagFrequency.get("logic") || 0)) * 9),
    },
    {
      category: "Analytical & Data Reasoning",
      score: Math.min(95, 40 + ((tagFrequency.get("data") || 0) + (tagFrequency.get("math") || 0) + (tagFrequency.get("research") || 0)) * 9),
    },
    {
      category: "Design & Creative Expression",
      score: Math.min(95, 40 + ((tagFrequency.get("design") || 0) + (tagFrequency.get("creative") || 0) + (tagFrequency.get("visual") || 0)) * 9),
    },
    {
      category: "Business, Finance & Leadership",
      score: Math.min(95, 40 + ((tagFrequency.get("business") || 0) + (tagFrequency.get("finance") || 0) + (tagFrequency.get("leadership") || 0)) * 9),
    },
    {
      category: "Science, Hardware & Healthcare",
      score: Math.min(95, 40 + ((tagFrequency.get("science") || 0) + (tagFrequency.get("biology") || 0) + (tagFrequency.get("engineering") || 0)) * 9),
    },
  ].sort((a, b) => b.score - a.score);

  const strengthCandidates: string[] = [];
  if ((tagFrequency.get("logic") || 0) >= 2) strengthCandidates.push("Structured step-by-step problem solving");
  if ((tagFrequency.get("data") || 0) >= 2 || (tagFrequency.get("research") || 0) >= 2) strengthCandidates.push("Evidence-based & analytical inquiry");
  if ((tagFrequency.get("creative") || 0) >= 2 || (tagFrequency.get("design") || 0) >= 2) strengthCandidates.push("Visual & human-centered creativity");
  if ((tagFrequency.get("communication") || 0) >= 2 || (tagFrequency.get("leadership") || 0) >= 2) strengthCandidates.push("Team communication & initiative");
  if ((tagFrequency.get("structured") || 0) >= 2 || (tagFrequency.get("finance") || 0) >= 2) strengthCandidates.push("Precision and organized execution");
  if (strengthCandidates.length === 0) {
    strengthCandidates.push("Balanced curiosity across multiple disciplines", "Openness to testing new activities");
  }

  const categoriesToExplore = Array.from(
    new Set(scoredCareers.slice(0, 4).map((s) => s.career.category))
  );

  const summary = {
    interest_patterns: interestBuckets,
    possible_strengths: strengthCandidates,
    categories_to_explore: categoriesToExplore,
    note: "Self-reflection and exploration tool only — not a clinically validated psychological test or guaranteed career prediction.",
  };

  return { summary, answerRecords, scoredCareers: scoredCareers.slice(0, 5) };
}

export function buildDefaultRoadmapTasks(career: CareerDTO) {
  const firstSkill = career.required_skills[0] || "Core foundational skill";
  const secondSkill = career.required_skills[1] || "Supporting practical skill";
  const startPoint = career.learning_starting_points[0] || "Complete an introductory mini-project";
  const opp = career.opportunities_to_explore[0] || "Explore a relevant student workshop or course";

  return [
    {
      stage_number: 1,
      stage_name: "Understand the career",
      title: `Explore what ${career.title} professionals actually do`,
      description: `${career.day_to_day} Review challenges and compare with 1-2 other careers.`,
      suggested_resource: "MANZIVO Career Comparison Tool",
      status: "todo" as const,
    },
    {
      stage_number: 2,
      stage_name: "Learn foundational skills",
      title: `Start practicing ${firstSkill} & ${secondSkill}`,
      description: "Break each skill into small weekly practice blocks alongside Intermediate studies.",
      suggested_resource: "MANZIVO Skill Gap Analyzer",
      status: "todo" as const,
    },
    {
      stage_number: 3,
      stage_name: "Complete beginner projects",
      title: startPoint,
      description: "Focus on finishing one small, working beginner project rather than watching endless tutorials.",
      suggested_resource: "MANZIVO Career Testing Lab",
      status: "todo" as const,
    },
    {
      stage_number: 4,
      stage_name: "Build a portfolio",
      title: `Document 2 beginner samples for ${career.title}`,
      description: "Write short summaries explaining what you built or analyzed, what went wrong, and what you learned.",
      suggested_resource: "GitHub / Notion / PDF Portfolio",
      status: "todo" as const,
    },
    {
      stage_number: 5,
      stage_name: "Explore relevant courses",
      title: "Take 1 beginner-friendly structured course",
      description: "Verify prerequisites and balance study hours with board exam preparation.",
      suggested_resource: career.learning_pathways[0] || "DigiSkills / Coursera Financial Aid",
      status: "todo" as const,
    },
    {
      stage_number: 6,
      stage_name: "Find internships or opportunities",
      title: opp,
      description: "Save relevant scholarships, competitions, or youth fellowships and track deadlines.",
      suggested_resource: "MANZIVO Opportunity Finder",
      status: "todo" as const,
    },
    {
      stage_number: 7,
      stage_name: "Prepare for university or professional pathways",
      title: `Research degrees linked to ${career.title}`,
      description: `${career.education_requirements} Always verify current admission dates directly on university websites.`,
      suggested_resource: "MANZIVO Degree Finder",
      status: "todo" as const,
    },
  ];
}

export function getAuthorizedStudentContext(db: DatabaseSync, userId: number) {
  const user = db
    .prepare("SELECT id, full_name, age_group FROM users WHERE id = ?")
    .get(userId) as { id: number; full_name: string; age_group: string } | undefined;

  const profile = db
    .prepare("SELECT * FROM student_profiles WHERE user_id = ?")
    .get(userId) as Record<string, unknown> | undefined;

  const latestAssessment = db
    .prepare("SELECT summary_json, created_at FROM assessments WHERE user_id = ? ORDER BY id DESC LIMIT 1")
    .get(userId) as { summary_json: string; created_at: string } | undefined;

  const savedCareers = db
    .prepare(
      `SELECT c.title, c.category FROM saved_careers sc
       JOIN careers c ON c.id = sc.career_id
       WHERE sc.user_id = ?`
    )
    .all(userId) as Array<{ title: string; category: string }>;

  const recommendations = db
    .prepare(
      `SELECT c.title, cr.match_score, cr.explanation
       FROM career_recommendations cr
       JOIN careers c ON c.id = cr.career_id
       WHERE cr.user_id = ?
       ORDER BY cr.id DESC LIMIT 4`
    )
    .all(userId) as Array<{ title: string; match_score: number; explanation: string }>;

  const reflections = db
    .prepare(
      `SELECT cc.title as challenge_title, cc.category, cr.enjoyed, cr.difficulty_rating, cr.learned_notes
       FROM challenge_reflections cr
       JOIN career_challenges cc ON cc.id = cr.challenge_id
       WHERE cr.user_id = ?
       ORDER BY cr.id DESC LIMIT 5`
    )
    .all(userId) as Array<{
      challenge_title: string;
      category: string;
      enjoyed: number;
      difficulty_rating: number;
      learned_notes: string;
    }>;

  return {
    name: user?.full_name || "Student",
    ageGroup: user?.age_group || "16-19",
    educationLevel: profile ? String(profile.education_level || "") : "",
    currentSubjects: profile ? safeJsonParse<string[]>(profile.current_subjects, []) : [],
    favoriteSubjects: profile ? safeJsonParse<string[]>(profile.favorite_subjects, []) : [],
    interests: profile ? safeJsonParse<string[]>(profile.interests, []) : [],
    skills: profile ? safeJsonParse<string[]>(profile.skills, []) : [],
    careerGoals: profile ? String(profile.career_goals || "") : "",
    preferredLocation: profile ? String(profile.preferred_location || "") : "",
    assessmentSummary: latestAssessment
      ? safeJsonParse<Record<string, unknown>>(latestAssessment.summary_json, {})
      : null,
    savedCareers,
    recommendations,
    labReflections: reflections,
  };
}
