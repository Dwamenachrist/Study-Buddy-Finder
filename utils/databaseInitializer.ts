import { collection, doc, writeBatch, getDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { UNIVERSITY_COURSES } from '../data/courses';

/**
 * Initialize the database with essential data like courses
 * This should be run once when the app is first deployed
 */
export const initializeDatabase = async (): Promise<boolean> => {
  try {
    console.log('🚀 Initializing database with essential data...');
    
    // Check if courses already exist
    const coursesDoc = await getDoc(doc(db, 'app_data', 'courses_initialized'));
    if (coursesDoc.exists()) {
      console.log('✅ Database already initialized');
      return true;
    }
    
    const batch = writeBatch(db);
    
    // Add all university courses
    UNIVERSITY_COURSES.forEach((course) => {
      const courseRef = doc(collection(db, 'courses'));
      batch.set(courseRef, {
        ...course,
        createdAt: Date.now(),
        isActive: true
      });
    });
    
    // Mark as initialized
    const initRef = doc(db, 'app_data', 'courses_initialized');
    batch.set(initRef, {
      initialized: true,
      timestamp: Date.now(),
      coursesCount: UNIVERSITY_COURSES.length
    });
    
    await batch.commit();
    
    console.log(`✅ Database initialized with ${UNIVERSITY_COURSES.length} courses`);
    return true;
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    return false;
  }
};

/**
 * Get all available courses from the database
 */
export const getAllCourses = async () => {
  try {
    const { getDocs, collection } = await import('firebase/firestore');
    const coursesSnapshot = await getDocs(collection(db, 'courses'));
    return coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching courses:', error);
    return UNIVERSITY_COURSES; // Fallback to hardcoded courses
  }
};

/**
 * Clean up old sample/demo data
 */
export const cleanupSampleData = async (): Promise<boolean> => {
  try {
    console.log('🧹 Cleaning up sample data...');
    
    const { getDocs, collection, writeBatch, query, where } = await import('firebase/firestore');
    const batch = writeBatch(db);
    
    // Remove users that start with 'sample_user_'
    const usersSnapshot = await getDocs(
      query(collection(db, 'users'), where('uid', '>=', 'sample_user_'), where('uid', '<=', 'sample_user_\uf8ff'))
    );
    
    usersSnapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
    
    console.log(`✅ Cleaned up ${usersSnapshot.size} sample users`);
    return true;
  } catch (error) {
    console.error('❌ Error cleaning up sample data:', error);
    return false;
  }
};


