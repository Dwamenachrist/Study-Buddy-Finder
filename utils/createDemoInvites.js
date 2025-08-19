import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export const createDemoInvitations = async (currentUserId) => {
  try {
    console.log('📧 Creating demo invitations...');
    
    const demoInvites = [
      {
        senderId: 'sample_user_1',
        receiverId: currentUserId,
        message: 'Hi! Would you like to study DCIT 304 (Computer Networks) together? I have some practice questions we could work through.',
        sessionData: {
          courses: [
            { code: 'DCIT 304', name: 'Computer Networks' }
          ],
          requestedBy: 'Michael Owusu',
          suggestedTime: 'Tomorrow 2:00 PM',
          location: 'Library Study Room B'
        },
        status: 'pending',
        timestamp: serverTimestamp(),
        type: 'study_session',
        isSampleUser: true
      },
      {
        senderId: 'sample_user_2', 
        receiverId: currentUserId,
        message: 'Hey! I noticed we both take DCIT 305. Want to work on the web development project together?',
        sessionData: {
          courses: [
            { code: 'DCIT 305', name: 'Web Development' }
          ],
          requestedBy: 'Jennifer Boateng',
          suggestedTime: 'Friday 4:00 PM',
          location: 'Computer Lab'
        },
        status: 'pending',
        timestamp: serverTimestamp(),
        type: 'study_session',
        isSampleUser: true
      }
    ];
    
    for (const invite of demoInvites) {
      const docRef = await addDoc(collection(db, 'invitations'), invite);
      console.log(`✅ Created demo invite: ${docRef.id}`);
    }
    
    console.log('🎉 Demo invitations created successfully!');
    return true;
  } catch (error) {
    console.error('❌ Error creating demo invitations:', error);
    return false;
  }
};
