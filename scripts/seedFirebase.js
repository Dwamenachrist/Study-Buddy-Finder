import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

// Your Firebase config (replace with your actual config)
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Sample data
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
    updatedAt: Date.now() - 86400000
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
    updatedAt: Date.now() - 172800000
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
    updatedAt: Date.now() - 259200000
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
    lastActivity: Date.now() - 3600000,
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
    lastActivity: Date.now() - 7200000,
    schedule: 'Tuesdays & Thursdays 6:00 PM',
    location: 'Online (Zoom)'
  }
];

async function seedFirebaseData() {
  console.log('🌱 Starting Firebase data seeding...');
  
  try {
    // Seed users collection
    console.log('👥 Seeding users...');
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
    
    // Seed studyGroups collection
    console.log('📚 Seeding study groups...');
    for (const group of SAMPLE_GROUPS) {
      const groupRef = doc(db, 'studyGroups', group.id);
      const groupDoc = await getDoc(groupRef);
      
      if (!groupDoc.exists()) {
        await setDoc(groupRef, group);
        console.log(`✅ Added group: ${group.name}`);
      } else {
        console.log(`⏭️ Group already exists: ${group.name}`);
      }
    }
    
    console.log('🎉 Firebase seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding Firebase:', error);
  }
}

// Run the seeding function
seedFirebaseData();
