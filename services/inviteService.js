import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, arrayUnion, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export const sendStudyInvite = async (senderId, receiverId, message = '', sessionData = {}) => {
  try {
    console.log(`📧 Sending study invite from ${senderId} to ${receiverId}`);
    
    // Check if receiver is a sample user (dummy data)
    const isSampleUser = receiverId.startsWith('sample_user_');
    
    const inviteData = {
      senderId,
      receiverId,
      message,
      sessionData, // Could include time, location, subject, etc.
      status: 'pending', // pending, accepted, declined
      timestamp: serverTimestamp(),
      type: 'study_session',
      isSampleUser // Flag to indicate dummy data
    };
    
    // Add to invitations collection
    const docRef = await addDoc(collection(db, 'invitations'), inviteData);
    console.log(`✅ Invite saved to Firebase with ID: ${docRef.id}`);
    
    // Update recipient's notification count (only for real users)
    if (!isSampleUser) {
      try {
        const receiverRef = doc(db, 'users', receiverId);
        const receiverDoc = await getDoc(receiverRef);
        
        if (receiverDoc.exists()) {
          await updateDoc(receiverRef, {
            pendingInvites: arrayUnion(docRef.id),
            lastNotification: serverTimestamp()
          });
          console.log(`📬 Updated receiver's notification count`);
        }
      } catch (notifError) {
        console.log('⚠️ Could not update notification count:', notifError.message);
      }
    } else {
      console.log(`⚠️ Skipping notification update for sample user: ${receiverId}`);
    }
    
    return docRef.id;
  } catch (error) {
    console.error('❌ Error sending study invite:', error);
    throw error;
  }
};

export const updateInviteStatus = async (inviteId, status, responderId) => {
  try {
    const inviteRef = doc(db, 'invitations', inviteId);
    await updateDoc(inviteRef, {
      status,
      respondedAt: serverTimestamp(),
      responderId
    });
    
    console.log(`✅ Invite ${inviteId} status updated to: ${status}`);
    return true;
  } catch (error) {
    console.error('❌ Error updating invite status:', error);
    throw error;
  }
};

export const getUserInvites = async (userId) => {
  try {
    console.log(`🔍 Fetching invites for user: ${userId}`);
    
    // Simplified query without orderBy to avoid index requirement
    const invitesQuery = query(
      collection(db, 'invitations'),
      where('receiverId', '==', userId)
    );
    
    const snapshot = await getDocs(invitesQuery);
    const invites = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate() || new Date()
    }));
    
    // Sort client-side instead of server-side
    invites.sort((a, b) => b.timestamp - a.timestamp);
    
    console.log(`📧 Found ${invites.length} invites`);
    return invites;
  } catch (error) {
    console.error('❌ Error fetching user invites:', error);
    return [];
  }
};
