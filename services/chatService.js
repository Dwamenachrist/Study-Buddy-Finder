import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  doc,
  updateDoc,
  arrayUnion,
  where,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { db } from '../firebaseConfig';

export const createChatRoom = async (participants, name = null) => {
  try {
    const chatData = {
      participants,
      name: name || `Chat with ${participants.length} members`,
      createdAt: serverTimestamp(),
      lastMessage: null,
      lastActivity: serverTimestamp(),
      isGroup: participants.length > 2
    };
    
    const docRef = await addDoc(collection(db, 'chats'), chatData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating chat room:', error);
    throw error;
  }
};

export const sendMessage = async (chatId, senderId, message, type = 'text') => {
  try {
    const messageData = {
      chatId,
      senderId,
      message,
      type, // 'text', 'image', 'file', etc.
      timestamp: serverTimestamp(),
      isRead: false
    };
    
    // Add message to messages collection
    await addDoc(collection(db, 'messages'), messageData);
    console.log('✅ Message added to messages collection');
    
    // Create or update chat room document
    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);
    
    if (!chatDoc.exists()) {
      // Create new chat room
      console.log(`📝 Creating new chat room: ${chatId}`);
      await setDoc(chatRef, {
        id: chatId,
        participants: [senderId], // Add more participants as needed
        lastMessage: message,
        lastActivity: serverTimestamp(),
        createdAt: serverTimestamp()
      });
    } else {
      // Update existing chat room
      console.log(`📝 Updating existing chat room: ${chatId}`);
      await updateDoc(chatRef, {
        lastMessage: message,
        lastActivity: serverTimestamp()
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const getChatMessages = (chatId, callback) => {
  try {
    console.log(`🔍 Setting up listener for chatId: ${chatId}`);
    
    // Simplified query - just filter by chatId first
    const q = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId)
    );
    
    return onSnapshot(q, (snapshot) => {
      console.log(`📨 Snapshot received: ${snapshot.docs.length} messages`);
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate() || new Date()
      }));
      
      // Sort messages client-side to avoid index issues
      messages.sort((a, b) => a.timestamp - b.timestamp);
      
      callback(messages);
    }, (error) => {
      console.error('❌ Error in messages listener:', error);
      // Return empty array on error
      callback([]);
    });
  } catch (error) {
    console.error('❌ Error setting up messages listener:', error);
    callback([]);
    return () => {}; // Return empty unsubscribe function
  }
};

export const getUserChats = (userId, callback) => {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', userId),
    orderBy('lastActivity', 'desc')
  );
  
  return onSnapshot(q, (snapshot) => {
    const chats = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      lastActivity: doc.data().lastActivity?.toDate() || new Date()
    }));
    callback(chats);
  });
};

export const markMessageAsRead = async (messageId) => {
  try {
    const messageRef = doc(db, 'messages', messageId);
    await updateDoc(messageRef, { isRead: true });
  } catch (error) {
    console.error('Error marking message as read:', error);
  }
};

// Sample data for demo
export const createSampleChatData = async (currentUserId) => {
  try {
    // Create a sample chat room
    const chatId = await createChatRoom([currentUserId, 'sample_user_1'], 'DCIT 302 Study Group');
    
    // Add some sample messages
    const sampleMessages = [
      { senderId: 'sample_user_1', message: 'Hey! Ready for today\'s study session?', timestamp: Date.now() - 3600000 },
      { senderId: currentUserId, message: 'Yes! I\'ve prepared the HCI principles we discussed', timestamp: Date.now() - 3000000 },
      { senderId: 'sample_user_1', message: 'Perfect! I found some great examples of bad UI design', timestamp: Date.now() - 1800000 },
      { senderId: 'sample_user_1', message: 'Should we meet at the library as planned?', timestamp: Date.now() - 300000 }
    ];
    
    for (const msg of sampleMessages) {
      await sendMessage(chatId, msg.senderId, msg.message);
    }
    
    return chatId;
  } catch (error) {
    console.error('Error creating sample chat data:', error);
    return null;
  }
};
