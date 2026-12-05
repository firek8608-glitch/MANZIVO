export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'counsellor', 'admin')) DEFAULT 'student',
  full_name TEXT NOT NULL,
  age_group TEXT DEFAULT '16-19',
  guardian_consent INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS student_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  education_level TEXT DEFAULT 'Intermediate (FSc / ICS / ICom / FA)',
  current_subjects TEXT NOT NULL DEFAULT '[]',
  favorite_subjects TEXT NOT NULL DEFAULT '[]',
  interests TEXT NOT NULL DEFAULT '[]',
  skills TEXT NOT NULL DEFAULT '[]',
  career_goals TEXT DEFAULT '',
  preferred_location TEXT DEFAULT 'Pakistan (Any Major City)',
  budget_preference TEXT DEFAULT '',
  onboarding_completed INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'MANZIVO Self-Reflection Assessment',
  summary_json TEXT NOT NULL,
  is_self_reflection_ack INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS assessment_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_key TEXT NOT NULL,
  question_text TEXT NOT NULL,
  answer_value TEXT NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS careers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  short_description TEXT NOT NULL,
  day_to_day TEXT NOT NULL,
  required_skills TEXT NOT NULL DEFAULT '[]',
  education_requirements TEXT NOT NULL,
  related_degree_slugs TEXT NOT NULL DEFAULT '[]',
  potential_challenges TEXT NOT NULL DEFAULT '[]',
  learning_starting_points TEXT NOT NULL DEFAULT '[]',
  work_environment TEXT NOT NULL,
  learning_pathways TEXT NOT NULL DEFAULT '[]',
  opportunities_to_explore TEXT NOT NULL DEFAULT '[]',
  interest_tags TEXT NOT NULL DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS career_recommendations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_id INTEGER REFERENCES assessments(id) ON DELETE SET NULL,
  career_id INTEGER NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  match_score INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS universities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL,
  city TEXT NOT NULL,
  province TEXT NOT NULL,
  sector TEXT NOT NULL CHECK (sector IN ('Public', 'Private')),
  website_url TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'Needs Verification',
  verification_note TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS degrees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  field_of_study TEXT NOT NULL,
  duration_years TEXT NOT NULL,
  subjects_covered TEXT NOT NULL DEFAULT '[]',
  typical_admission_requirements TEXT NOT NULL,
  related_career_slugs TEXT NOT NULL DEFAULT '[]',
  skills_developed TEXT NOT NULL DEFAULT '[]',
  verification_status TEXT NOT NULL DEFAULT 'Needs Verification',
  verification_note TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS university_degrees (
  university_id INTEGER NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  degree_id INTEGER NOT NULL REFERENCES degrees(id) ON DELETE CASCADE,
  notes TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'Needs Verification',
  PRIMARY KEY (university_id, degree_id)
);

CREATE TABLE IF NOT EXISTS skill_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  career_id INTEGER NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  category TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('missing', 'learning', 'confident')) DEFAULT 'missing',
  self_reported_progress INTEGER NOT NULL DEFAULT 0 CHECK (self_reported_progress >= 0 AND self_reported_progress <= 100),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, career_id, skill_name)
);

CREATE TABLE IF NOT EXISTS career_roadmaps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  career_id INTEGER REFERENCES careers(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  target_completion_date TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS roadmap_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  roadmap_id INTEGER NOT NULL REFERENCES career_roadmaps(id) ON DELETE CASCADE,
  stage_number INTEGER NOT NULL,
  stage_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  suggested_resource TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('todo', 'in_progress', 'done')) DEFAULT 'todo',
  target_date TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS saved_careers (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  career_id INTEGER NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, career_id)
);

CREATE TABLE IF NOT EXISTS career_comparisons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  career_ids TEXT NOT NULL DEFAULT '[]',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ai_conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'unconfigured_demo',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ai_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS counsellor_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_initials TEXT NOT NULL,
  bio TEXT NOT NULL,
  qualifications TEXT NOT NULL,
  years_experience INTEGER NOT NULL DEFAULT 0,
  specializations TEXT NOT NULL DEFAULT '[]',
  languages TEXT NOT NULL DEFAULT '[]',
  consultation_formats TEXT NOT NULL DEFAULT '[]',
  pricing_pkr TEXT NOT NULL DEFAULT 'Free Demo Session',
  is_demo INTEGER NOT NULL DEFAULT 1,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('demo', 'pending', 'verified', 'rejected')) DEFAULT 'demo',
  is_active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS counsellor_availability (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  counsellor_id INTEGER NOT NULL REFERENCES counsellor_profiles(user_id) ON DELETE CASCADE,
  day_of_week TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  slot_label TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  counsellor_id INTEGER NOT NULL REFERENCES counsellor_profiles(user_id) ON DELETE CASCADE,
  availability_id INTEGER REFERENCES counsellor_availability(id) ON DELETE SET NULL,
  slot_date TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  consultation_type TEXT NOT NULL,
  student_concern TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled', 'completed')) DEFAULT 'pending',
  private_counsellor_notes TEXT NOT NULL DEFAULT '',
  student_feedback_rating INTEGER,
  student_feedback_comment TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS approved_counselling_summaries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  appointment_id INTEGER NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ai_conversation_id INTEGER REFERENCES ai_conversations(id) ON DELETE SET NULL,
  summary_json TEXT NOT NULL,
  student_approved INTEGER NOT NULL DEFAULT 0,
  approved_at TEXT
);

CREATE TABLE IF NOT EXISTS counsellor_recommendations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  counsellor_id INTEGER NOT NULL REFERENCES counsellor_profiles(user_id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recommendations_text TEXT NOT NULL,
  next_steps TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS career_challenges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Programming', 'Graphic Design', 'Marketing', 'Entrepreneurship', 'Data Analysis')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate')),
  estimated_minutes INTEGER NOT NULL,
  instructions TEXT NOT NULL,
  interactive_prompt_json TEXT NOT NULL,
  related_career_slugs TEXT NOT NULL DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS challenge_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  challenge_id INTEGER NOT NULL REFERENCES career_challenges(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  submission_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('submitted', 'completed')) DEFAULT 'completed',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS challenge_reflections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  submission_id INTEGER NOT NULL UNIQUE REFERENCES challenge_submissions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id INTEGER NOT NULL REFERENCES career_challenges(id) ON DELETE CASCADE,
  enjoyed INTEGER NOT NULL,
  difficulty_rating INTEGER NOT NULL CHECK (difficulty_rating BETWEEN 1 AND 5),
  try_similar_again INTEGER NOT NULL,
  learned_notes TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Scholarships', 'Internships', 'Competitions', 'Online Learning', 'Training Programs', 'Student Development')),
  description TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  education_level TEXT NOT NULL,
  location TEXT NOT NULL,
  work_mode TEXT NOT NULL CHECK (work_mode IN ('Remote', 'Onsite', 'Hybrid')),
  deadline TEXT NOT NULL,
  official_url TEXT NOT NULL,
  is_demo INTEGER NOT NULL DEFAULT 1,
  verification_status TEXT NOT NULL DEFAULT 'Demo Listing — Verify Before Applying',
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS saved_opportunities (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS application_tracking (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id INTEGER NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('saved', 'applied', 'interviewing', 'accepted', 'rejected')) DEFAULT 'saved',
  applied_at TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, opportunity_id)
);
`;
