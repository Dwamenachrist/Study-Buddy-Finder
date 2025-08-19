import { Course } from '../firebaseConfig';

export const UNIVERSITY_COURSES: Course[] = [
  // Computer Science Department
  { code: 'DCIT 101', name: 'Introduction to Computer Science' },
  { code: 'DCIT 102', name: 'Computer Hardware Fundamentals' },
  { code: 'DCIT 103', name: 'Office Productivity Tools' },
  { code: 'DCIT 104', name: 'Programming Fundamentals' },
  { code: 'DCIT 201', name: 'Programming I' },
  { code: 'DCIT 202', name: 'Mobile Application Development' },
  { code: 'DCIT 203', name: 'Digital and Logic Systems Design' },
  { code: 'DCIT 204', name: 'Data Structures and Algorithms I' },
  { code: 'DCIT 205', name: 'MultiMedia and Web Design' },
  { code: 'DCIT 301', name: 'Operating Systems' },
  { code: 'DCIT 302', name: 'Human Computer Interaction' },
  { code: 'DCIT 303', name: 'Computer Networks' },
  { code: 'DCIT 304', name: 'Data Structures and Algorithms II' },
  { code: 'DCIT 305', name: 'Database Fundamentals' },
  { code: 'DCIT 306', name: 'E-Business Architectures' },
  { code: 'DCIT 308', name: 'Software Engineering' },
  { code: 'DCIT 401', name: 'Compiler Construction' },
  { code: 'DCIT 402', name: 'Management Information Systems' },
  { code: 'DCIT 403', name: 'Computer Graphics and Visualization' },
  { code: 'DCIT 404', name: 'Artificial Intelligence' },
  { code: 'DCIT 405', name: 'System Security' },
  { code: 'DCIT 411', name: 'Network Security' },
  { code: 'DCIT 412', name: 'Advanced Database Management' },
  
  // Mathematics Department
  { code: 'MATH 101', name: 'Algebra and Trigonometry' },
  { code: 'MATH 121', name: 'Calculus I' },
  { code: 'MATH 122', name: 'Calculus II' },
  { code: 'MATH 123', name: 'Vectors and Geometry' },
  { code: 'MATH 201', name: 'Calculus III' },
  { code: 'MATH 202', name: 'Differential Equations I' },
  { code: 'MATH 223', name: 'Sets Logic and Algebra' },
  { code: 'MATH 301', name: 'Real Analysis I' },
  { code: 'MATH 302', name: 'Abstract Algebra I' },
  { code: 'MATH 303', name: 'Numerical Analysis I' },
  { code: 'MATH 321', name: 'Mathematical Statistics' },
  { code: 'MATH 359', name: 'Discrete Mathematics' },
  
  // Statistics Department
  { code: 'STAT 101', name: 'Introduction to Statistics and Probability I' },
  { code: 'STAT 102', name: 'Introduction to Statistics and Probability II' },
  { code: 'STAT 201', name: 'Probability I' },
  { code: 'STAT 202', name: 'Statistical Inference I' },
  { code: 'STAT 203', name: 'Introduction to Statistical Computing' },
  { code: 'STAT 301', name: 'Probability II' },
  { code: 'STAT 302', name: 'Statistical Inference II' },
  { code: 'STAT 303', name: 'Linear Models' },
  { code: 'STAT 304', name: 'Sample Survey Methods' },
  { code: 'STAT 401', name: 'Advanced Statistical Methods' },
  
  // Physics Department
  { code: 'PHYS 101', name: 'Mechanics' },
  { code: 'PHYS 102', name: 'Electricity and Magnetism' },
  { code: 'PHYS 103', name: 'Heat and Properties of Matter' },
  { code: 'PHYS 143', name: 'Practical Physics I' },
  { code: 'PHYS 201', name: 'Waves and Optics' },
  { code: 'PHYS 202', name: 'Modern Physics' },
  { code: 'PHYS 243', name: 'Practical Physics II' },
  { code: 'PHYS 301', name: 'Classical Mechanics' },
  { code: 'PHYS 302', name: 'Electromagnetic Theory' },
  { code: 'PHYS 303', name: 'Quantum Mechanics I' },
  
  // Chemistry Department
  { code: 'CHEM 101', name: 'General Chemistry I' },
  { code: 'CHEM 102', name: 'General Chemistry II' },
  { code: 'CHEM 161', name: 'Practical Chemistry I' },
  { code: 'CHEM 201', name: 'Organic Chemistry I' },
  { code: 'CHEM 202', name: 'Physical Chemistry I' },
  { code: 'CHEM 203', name: 'Inorganic Chemistry I' },
  { code: 'CHEM 261', name: 'Practical Chemistry II' },
  
  // Business Administration
  { code: 'UGBS 101', name: 'Principles of Management' },
  { code: 'UGBS 102', name: 'Organizational Behaviour' },
  { code: 'UGBS 103', name: 'Financial Accounting I' },
  { code: 'UGBS 201', name: 'Marketing Management' },
  { code: 'UGBS 202', name: 'Financial Management' },
  { code: 'UGBS 203', name: 'Operations Management' },
  { code: 'UGBS 301', name: 'Strategic Management' },
  { code: 'UGBS 302', name: 'International Business' },
  
  // Economics
  { code: 'ECON 101', name: 'Introduction to Economics I' },
  { code: 'ECON 102', name: 'Introduction to Economics II' },
  { code: 'ECON 201', name: 'Intermediate Microeconomics' },
  { code: 'ECON 202', name: 'Intermediate Macroeconomics' },
  { code: 'ECON 301', name: 'Econometrics I' },
  { code: 'ECON 302', name: 'Development Economics' },
  
  // English Department
  { code: 'ENGL 101', name: 'Use of English I' },
  { code: 'ENGL 102', name: 'Use of English II' },
  { code: 'ENGL 201', name: 'African Literature' },
  { code: 'ENGL 202', name: 'English Literature' },
  { code: 'ENGL 301', name: 'Advanced Composition' },
  
  // General Studies
  { code: 'AFST 201', name: 'African Studies' },
  { code: 'PHIL 101', name: 'Introduction to Philosophy' },
  { code: 'RELI 101', name: 'Introduction to Religion' },
  { code: 'FREN 101', name: 'Elementary French I' },
  { code: 'FREN 102', name: 'Elementary French II' }
];

// Study preferences options
export const STUDY_PREFERENCES = [
  'Group Study',
  'One-on-One',
  'Library Study',
  'Online Study',
  'Morning Study',
  'Evening Study',
  'Weekend Study',
  'Quiet Environment',
  'Discussion Based',
  'Problem Solving',
  'Note Taking',
  'Exam Preparation'
];

// University departments
export const DEPARTMENTS = [
  'Computer Science',
  'Mathematics',
  'Statistics', 
  'Physics',
  'Chemistry',
  'Business Administration',
  'Economics',
  'English',
  'Engineering',
  'Medicine',
  'Law',
  'Psychology',
  'Political Science',
  'Sociology',
  'Geography',
  'History'
];

// Academic years
export const ACADEMIC_YEARS = [
  'First Year',
  'Second Year', 
  'Third Year',
  'Fourth Year',
  'Graduate Student'
];


