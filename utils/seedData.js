import { collection, doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

// Sample data to seed the database
const SAMPLE_USERS = [
  {
    uid: 'sample_user_1',
    fullName: 'Michael Owusu',
    email: 'michael.owusu@st.ug.edu.gh',
    department: 'Computer Science',
    year: 'Third Year',
    preferences: ['Group Study', 'Library'],
    about: 'I love collaborative learning and working on programming projects together!',
    courses: [
      { code: 'DCIT 302', name: 'Human Computer Interaction' },
      { code: 'DCIT 301', name: 'Operating Systems' },
      { code: 'MATH 201', name: 'Calculus II' }
    ],
    completedSessions: 8,
    updatedAt: Date.now() - 86400000 // 1 day ago
  },
  {
    uid: 'sample_user_2',
    fullName: 'Jennifer Boateng',
    email: 'jennifer.boateng@st.ug.edu.gh',
    department: 'Computer Science',
    year: 'Second Year',
    preferences: ['One-on-One', 'Online Study'],
    about: 'I prefer focused study sessions and explaining concepts to others helps me learn better.',
    courses: [
      { code: 'DCIT 301', name: 'Operating Systems' },
      { code: 'DCIT 303', name: 'Database Systems' },
      { code: 'DCIT 304', name: 'Computer Networks' }
    ],
    completedSessions: 12,
    updatedAt: Date.now() - 172800000 // 2 days ago
  },
  {
    uid: 'sample_user_3',
    fullName: 'Kwame Asante',
    email: 'kwame.asante@st.ug.edu.gh',
    department: 'Engineering',
    year: 'Fourth Year',
    preferences: ['Group Study', 'Online Study'],
    about: 'Engineering student who enjoys solving complex problems and sharing knowledge.',
    courses: [
      { code: 'MATH 201', name: 'Calculus II' },
      { code: 'PHYS 201', name: 'Physics II' },
      { code: 'DCIT 305', name: 'Web Development' }
    ],
    completedSessions: 15,
    updatedAt: Date.now() - 259200000 // 3 days ago
  }
];

const SAMPLE_GROUPS = [
  {
    id: 'group_1',
    name: 'DCIT 302 Study Circle',
    course: 'DCIT 302',
    description: 'Weekly study sessions for Human Computer Interaction course',
    members: ['sample_user_1'],
    memberCount: 8,
    isPrivate: false,
    lastActivity: Date.now() - 3600000, // 1 hour ago
    schedule: 'Wednesdays 4:00 PM',
    location: 'Library Study Room A'
  },
  {
    id: 'group_2',
    name: 'Math Masterminds',
    course: 'MATH 201',
    description: 'Solving calculus problems together and helping each other understand complex concepts',
    members: ['sample_user_1', 'sample_user_3'],
    memberCount: 12,
    isPrivate: false,
    lastActivity: Date.now() - 7200000, // 2 hours ago
    schedule: 'Tuesdays & Thursdays 6:00 PM',
    location: 'Online (Zoom)'
  },
  {
    id: 'group_3',
    name: 'OS Deep Dive',
    course: 'DCIT 301',
    description: 'Understanding operating systems concepts through practical examples',
    members: ['sample_user_1', 'sample_user_2'],
    memberCount: 6,
    isPrivate: true,
    lastActivity: Date.now() - 86400000, // 1 day ago
    schedule: 'Saturdays 10:00 AM',
    location: 'Computer Lab'
  }
];

export const seedSampleData = async () => {
  try {
    console.log('🌱 Seeding sample data...');
    
    // Add sample users
    for (const user of SAMPLE_USERS) {
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        await setDoc(userRef, user);
        console.log(`✅ Added user: ${user.fullName}`);
      } else {
        console.log(`⏭️ User already exists: ${user.fullName}`);
      }
    }
    
    // Add sample groups
    for (const group of SAMPLE_GROUPS) {
      const groupRef = doc(db, 'studyGroups', group.id);
      const groupDoc = await getDoc(groupRef);
      
      if (!groupDoc.exists()) {
        await setDoc(groupRef, group);
        console.log(`Added group: ${group.name}`);
      }
    }
    
    console.log('Sample data seeding completed!');
    return true;
  } catch (error) {
    console.error('Error seeding sample data:', error);
    return false;
  }
};

// Call this function when you want to seed data
// seedSampleData();
