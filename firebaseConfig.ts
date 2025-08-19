import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  addDoc,
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  Timestamp,
  DocumentData 
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

// Type definitions
export interface Course {
  id?: string;
  code: string;
  name: string;
  department?: string;
  isActive?: boolean;
  createdAt?: number;
}

export interface UserProfile {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  courses: Course[];
  preferences: string[];
  department: string;
  year: string;
  about?: string;
  completedSessions?: number;
  isOnline?: boolean;
  lastSeen?: number;
  createdAt: number;
  updatedAt: number;
}

export interface StudyPartner {
  id: string;
  fullName: string;
  courses: Course[];
  preferences: string[];
  department?: string;
  year?: string;
  about?: string;
  isOnline?: boolean;
  lastSeen?: number;
}

export interface StudySession {
  id: string;
  createdBy: string;
  participants: string[];
  title: string;
  description: string;
  subject: string;
  scheduledTime: number;
  duration: number; // in minutes
  location: string;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  chatRoomId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'new_message' | 'study_session' | 'match_found' | 'group_invite' | 'session_reminder';
  title: string;
  message: string;
  data: Record<string, any>;
  isRead: boolean;
  createdAt: number;
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  subject: string;
  members: string[];
  createdBy: string;
  maxMembers: number;
  lastActivity: number;
  isPrivate: boolean;
  createdAt: number;
}

export interface Chat {
  id: string;
  participants: string[];
  type: 'direct' | 'group';
  lastMessage?: string;
  lastMessageTime?: number;
  lastActivity: number;
  sessionId?: string;
  groupId?: string;
  createdAt: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'file' | 'audio' | 'voice';
  timestamp: number;
  isRead: string[]; // Array of user IDs who have read the message
  status: 'sending' | 'sent' | 'delivered' | 'read'; // Message delivery status
  reactions: MessageReaction[]; // Emoji reactions
  replyTo?: string; // ID of message being replied to
  editedAt?: number; // Timestamp of last edit
  isEdited: boolean; // Whether message was edited
  attachment?: {
    name: string;
    size: number;
    type: string;
    downloadURL: string;
    filePath: string;
    duration?: number; // For voice messages
  };
}

export interface MessageReaction {
  userId: string;
  emoji: string; // '👍', '❤️', '😮', '😢', '😡', '🎉'
  timestamp: number;
}

export interface TypingStatus {
  userId: string;
  userName: string;
  isTyping: boolean;
  timestamp: number;
}

export interface Invitation {
  id: string;
  senderId: string;
  receiverId: string;
  type: 'study_session' | 'study_group';
  sessionData?: Partial<StudySession>;
  groupData?: Partial<StudyGroup>;
  message: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  createdAt: number;
  expiresAt: number;
}


// TODO: Replace the following with your app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
// Initialize Firebase Authentication and get a reference to the service
const auth = getAuth(app);

// Export Firebase services
export { db, auth, storage };

// Collections
const usersCollection = collection(db, 'users');
const coursesCollection = collection(db, 'courses');
const studyGroupsCollection = collection(db, 'studyGroups');
const studySessionsCollection = collection(db, 'studySessions');
const notificationsCollection = collection(db, 'notifications');
const chatsCollection = collection(db, 'chats');
const messagesCollection = collection(db, 'messages');
const invitationsCollection = collection(db, 'invitations');

// =============================================================================
// USER PROFILE FUNCTIONS
// =============================================================================

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    console.log('🔍 Fetching profile for UID:', uid);
    const docSnap = await getDoc(doc(db, 'users', uid));
    const profile = docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as UserProfile : null;
    console.log('📄 Profile result:', profile);
    return profile;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

export const createUserProfile = async (uid: string, profileData: Omit<UserProfile, 'id' | 'uid' | 'createdAt' | 'updatedAt'>): Promise<boolean> => {
  try {
    const now = Date.now();
    const userProfile: UserProfile = {
      ...profileData,
      id: uid,
      uid,
      createdAt: now,
      updatedAt: now,
      completedSessions: 0,
      isOnline: true,
      lastSeen: now
    };
    
    await setDoc(doc(db, 'users', uid), userProfile);
    console.log('✅ User profile created successfully');
    return true;
  } catch (error) {
    console.error('Error creating user profile:', error);
    return false;
  }
};

export const updateUserProfile = async (uid: string, updates: Partial<UserProfile>): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: Date.now()
    });
    console.log('✅ User profile updated successfully');
    return true;
  } catch (error) {
    console.error('Error updating user profile:', error);
    return false;
  }
};

export const updateUserOnlineStatus = async (uid: string, isOnline: boolean): Promise<void> => {
  try {
    await updateDoc(doc(db, 'users', uid), {
      isOnline,
      lastSeen: Date.now()
    });
  } catch (error) {
    console.error('Error updating online status:', error);
  }
};

// =============================================================================
// STUDY PARTNER MATCHING FUNCTIONS
// =============================================================================

export const getStudyPartners = async (userCourses: Course[] = [], excludeUid: string = '', limitCount: number = 10): Promise<StudyPartner[]> => {
  try {
    console.log('🔍 Looking for partners with courses:', userCourses);
    if (!userCourses.length) {
      console.log('❌ No courses provided');
      return [];
    }
    
    // Get all users except the current user
    const snapshot = await getDocs(usersCollection);
    const allUsers = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as StudyPartner))
      .filter(user => user.id !== excludeUid);
    
    console.log('👥 All users in database:', allUsers.length);
    
    // Filter users who have at least one matching course
    const userCoursesCodes = userCourses.map(c => c.code);
    console.log('📚 Looking for course codes:', userCoursesCodes);
    
    const matchingUsers = allUsers.filter(user => {
      if (!user.courses || !Array.isArray(user.courses)) return false;
      const userCourseCodes = user.courses.map(c => typeof c === 'string' ? c : c.code);
      const hasMatch = userCoursesCodes.some(code => userCourseCodes.includes(code));
      if (hasMatch) {
        console.log('✅ Found match:', user.fullName, 'with courses:', userCourseCodes);
      }
      return hasMatch;
    });
    
    // Sort by online status first, then by number of matching courses
    const sortedUsers = matchingUsers.sort((a, b) => {
      // Online users first
      if (a.isOnline && !b.isOnline) return -1;
      if (!a.isOnline && b.isOnline) return 1;
      
      // Then by number of matching courses (more matches first)
      const aMatches = a.courses?.filter(course => 
        userCoursesCodes.includes(typeof course === 'string' ? course : course.code)
      ).length || 0;
      const bMatches = b.courses?.filter(course => 
        userCoursesCodes.includes(typeof course === 'string' ? course : course.code)
      ).length || 0;
      
      return bMatches - aMatches;
    });
    
    console.log('🎯 Total matching users:', sortedUsers.length);
    return sortedUsers.slice(0, limitCount);
  } catch (error) {
    console.error('Error fetching study partners:', error);
    return [];
  }
};

// =============================================================================
// STUDY GROUPS FUNCTIONS
// =============================================================================

export const getUserStudyGroups = async (uid: string): Promise<StudyGroup[]> => {
  try {
    const q = query(
      studyGroupsCollection,
      where('members', 'array-contains', uid),
      orderBy('lastActivity', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudyGroup));
  } catch (error) {
    console.error('Error fetching study groups:', error);
    return [];
  }
};

export const createStudyGroup = async (groupData: Omit<StudyGroup, 'id' | 'createdAt' | 'lastActivity'>): Promise<string | null> => {
  try {
    const now = Date.now();
    const newGroup: Omit<StudyGroup, 'id'> = {
      ...groupData,
      createdAt: now,
      lastActivity: now
    };
    
    const docRef = await addDoc(studyGroupsCollection, newGroup);
    console.log('✅ Study group created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating study group:', error);
    return null;
  }
};

export const joinStudyGroup = async (groupId: string, uid: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studyGroups', groupId), {
      members: arrayUnion(uid),
      lastActivity: Date.now()
    });
    console.log('✅ User joined study group');
    return true;
  } catch (error) {
    console.error('Error joining study group:', error);
    return false;
  }
};

export const leaveStudyGroup = async (groupId: string, uid: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studyGroups', groupId), {
      members: arrayRemove(uid),
      lastActivity: Date.now()
    });
    console.log('✅ User left study group');
    return true;
  } catch (error) {
    console.error('Error leaving study group:', error);
    return false;
  }
};

export const updateStudyGroup = async (groupId: string, updates: Partial<StudyGroup>): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studyGroups', groupId), {
      ...updates,
      lastActivity: Date.now()
    });
    console.log('✅ Study group updated');
    return true;
  } catch (error) {
    console.error('Error updating study group:', error);
    return false;
  }
};

export const deleteStudyGroup = async (groupId: string): Promise<boolean> => {
  try {
    await deleteDoc(doc(db, 'studyGroups', groupId));
    console.log('✅ Study group deleted');
    return true;
  } catch (error) {
    console.error('Error deleting study group:', error);
    return false;
  }
};

// =============================================================================
// STUDY SESSIONS FUNCTIONS
// =============================================================================

export const createStudySession = async (sessionData: Omit<StudySession, 'id' | 'createdAt' | 'updatedAt'>): Promise<string | null> => {
  try {
    const now = Date.now();
    const newSession: Omit<StudySession, 'id'> = {
      ...sessionData,
      createdAt: now,
      updatedAt: now
    };
    
    const docRef = await addDoc(studySessionsCollection, newSession);
    console.log('✅ Study session created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating study session:', error);
    return null;
  }
};

export const getUserStudySessions = async (uid: string): Promise<StudySession[]> => {
  try {
    const q = query(
      studySessionsCollection,
      where('participants', 'array-contains', uid),
      orderBy('scheduledTime', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudySession));
  } catch (error) {
    console.error('Error fetching study sessions:', error);
    return [];
  }
};

export const updateStudySession = async (sessionId: string, updates: Partial<StudySession>): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studySessions', sessionId), {
      ...updates,
      updatedAt: Date.now()
    });
    console.log('✅ Study session updated');
    return true;
  } catch (error) {
    console.error('Error updating study session:', error);
    return false;
  }
};

export const joinStudySession = async (sessionId: string, uid: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studySessions', sessionId), {
      participants: arrayUnion(uid),
      updatedAt: Date.now()
    });
    console.log('✅ User joined study session');
    return true;
  } catch (error) {
    console.error('Error joining study session:', error);
    return false;
  }
};

export const leaveStudySession = async (sessionId: string, uid: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studySessions', sessionId), {
      participants: arrayRemove(uid),
      updatedAt: Date.now()
    });
    console.log('✅ User left study session');
    return true;
  } catch (error) {
    console.error('Error leaving study session:', error);
    return false;
  }
};

export const cancelStudySession = async (sessionId: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studySessions', sessionId), {
      status: 'cancelled',
      updatedAt: Date.now()
    });
    console.log('✅ Study session cancelled');
    return true;
  } catch (error) {
    console.error('Error cancelling study session:', error);
    return false;
  }
};

export const completeStudySession = async (sessionId: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'studySessions', sessionId), {
      status: 'completed',
      updatedAt: Date.now()
    });
    console.log('✅ Study session marked as completed');
    return true;
  } catch (error) {
    console.error('Error completing study session:', error);
    return false;
  }
};

// =============================================================================
// NOTIFICATIONS FUNCTIONS
// =============================================================================

export const createNotification = async (notificationData: Omit<Notification, 'id' | 'createdAt'>): Promise<string | null> => {
  try {
    const newNotification: Omit<Notification, 'id'> = {
      ...notificationData,
      createdAt: Date.now()
    };
    
    const docRef = await addDoc(notificationsCollection, newNotification);
    console.log('✅ Notification created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

export const getUserNotifications = async (uid: string, limitCount: number = 20): Promise<Notification[]> => {
  try {
    const q = query(
      notificationsCollection,
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
};

export const markNotificationAsRead = async (notificationId: string): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      isRead: true
    });
    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
};

// =============================================================================
// INVITATIONS FUNCTIONS
// =============================================================================

export const createInvitation = async (invitationData: Omit<Invitation, 'id' | 'createdAt' | 'expiresAt'>): Promise<string | null> => {
  try {
    const now = Date.now();
    const newInvitation: Omit<Invitation, 'id'> = {
      ...invitationData,
      createdAt: now,
      expiresAt: now + (7 * 24 * 60 * 60 * 1000) // Expires in 7 days
    };
    
    const docRef = await addDoc(invitationsCollection, newInvitation);
    console.log('✅ Invitation created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating invitation:', error);
    return null;
  }
};

export const getUserInvitations = async (uid: string): Promise<Invitation[]> => {
  try {
    const q = query(
      invitationsCollection,
      where('receiverId', '==', uid),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invitation));
  } catch (error) {
    console.error('Error fetching invitations:', error);
    return [];
  }
};

export const updateInvitationStatus = async (invitationId: string, status: 'accepted' | 'declined'): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'invitations', invitationId), {
      status
    });
    return true;
  } catch (error) {
    console.error('Error updating invitation status:', error);
    return false;
  }
};

// =============================================================================
// CHAT & MESSAGING FUNCTIONS
// =============================================================================

export const createChat = async (chatData: Omit<Chat, 'id' | 'createdAt'>): Promise<string | null> => {
  try {
    const now = Date.now();
    const newChat: Omit<Chat, 'id'> = {
      ...chatData,
      createdAt: now,
      lastActivity: now
    };
    
    const docRef = await addDoc(chatsCollection, newChat);
    console.log('✅ Chat created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating chat:', error);
    return null;
  }
};

export const getOrCreateDirectChat = async (user1Id: string, user2Id: string): Promise<string | null> => {
  try {
    // Check if direct chat already exists
    const q = query(
      chatsCollection,
      where('type', '==', 'direct'),
      where('participants', 'array-contains', user1Id)
    );
    
    const snapshot = await getDocs(q);
    const existingChat = snapshot.docs.find(doc => {
      const chat = doc.data() as Chat;
      return chat.type === 'direct' && chat.participants.includes(user2Id);
    });
    
    if (existingChat) {
      console.log('✅ Found existing direct chat:', existingChat.id);
      return existingChat.id;
    }
    
    // Create new direct chat
    const chatId = await createChat({
      participants: [user1Id, user2Id],
      type: 'direct',
      lastActivity: Date.now()
    });
    
    return chatId;
  } catch (error) {
    console.error('Error getting or creating direct chat:', error);
    return null;
  }
};

export const sendMessage = async (messageData: Omit<Message, 'id' | 'timestamp'>): Promise<string | null> => {
  try {
    const newMessage: Omit<Message, 'id'> = {
      ...messageData,
      timestamp: Date.now(),
      status: 'sending', // Initial status
      reactions: [], // Empty reactions array
      isEdited: false, // Not edited initially
      isRead: messageData.isRead || [] // Initialize read array
    };
    
    const docRef = await addDoc(messagesCollection, newMessage);
    console.log('✅ Message sent with ID:', docRef.id);
    
    // Update chat's last message and activity
    await updateDoc(doc(db, 'chats', messageData.chatId), {
      lastMessage: messageData.content,
      lastMessageTime: Date.now(),
      lastActivity: Date.now()
    });
    
    // Update message status to 'sent' after successful save
    await updateMessageStatus(docRef.id, 'sent');
    
    return docRef.id;
  } catch (error) {
    console.error('Error sending message:', error);
    return null;
  }
};

export const getChatMessages = async (chatId: string, limitCount: number = 50): Promise<Message[]> => {
  try {
    const q = query(
      messagesCollection,
      where('chatId', '==', chatId),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(q);
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
    
    // Return in chronological order (oldest first)
    return messages.reverse();
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    return [];
  }
};

export const subscribeToChat = (chatId: string, callback: (messages: Message[]) => void): (() => void) => {
  const q = query(
    messagesCollection,
    where('chatId', '==', chatId),
    orderBy('timestamp', 'desc'),
    limit(50)
  );
  
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
    // Return in chronological order (oldest first)
    callback(messages.reverse());
  });
};

export const markMessagesAsRead = async (chatId: string, userId: string): Promise<boolean> => {
  try {
    const q = query(
      messagesCollection,
      where('chatId', '==', chatId),
      where('isRead', 'array-contains', userId)
    );
    
    const snapshot = await getDocs(q);
    const { writeBatch } = await import('firebase/firestore');
    const batch = writeBatch(db);
    
    snapshot.docs.forEach(doc => {
      const message = doc.data() as Message;
      if (!message.isRead.includes(userId)) {
        batch.update(doc.ref, {
          isRead: arrayUnion(userId)
        });
      }
    });
    
    await batch.commit();
    return true;
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return false;
  }
};

// =============================================================================
// ENHANCED CHAT FUNCTIONS (PROFESSIONAL FEATURES)
// =============================================================================

export const updateMessageStatus = async (messageId: string, status: 'sent' | 'delivered' | 'read'): Promise<boolean> => {
  try {
    await updateDoc(doc(db, 'messages', messageId), {
      status,
      updatedAt: Date.now()
    });
    return true;
  } catch (error) {
    console.error('Error updating message status:', error);
    return false;
  }
};

export const addMessageReaction = async (messageId: string, userId: string, emoji: string): Promise<boolean> => {
  try {
    const messageRef = doc(db, 'messages', messageId);
    const messageDoc = await getDoc(messageRef);
    
    if (!messageDoc.exists()) return false;
    
    const message = messageDoc.data() as Message;
    const existingReactionIndex = message.reactions?.findIndex(r => r.userId === userId) || -1;
    
    if (existingReactionIndex >= 0) {
      // Update existing reaction
      const updatedReactions = [...(message.reactions || [])];
      updatedReactions[existingReactionIndex] = { userId, emoji, timestamp: Date.now() };
      
      await updateDoc(messageRef, { reactions: updatedReactions });
    } else {
      // Add new reaction
      const newReaction: MessageReaction = { userId, emoji, timestamp: Date.now() };
      await updateDoc(messageRef, {
        reactions: arrayUnion(newReaction)
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error adding message reaction:', error);
    return false;
  }
};

export const removeMessageReaction = async (messageId: string, userId: string): Promise<boolean> => {
  try {
    const messageRef = doc(db, 'messages', messageId);
    const messageDoc = await getDoc(messageRef);
    
    if (!messageDoc.exists()) return false;
    
    const message = messageDoc.data() as Message;
    const updatedReactions = message.reactions?.filter(r => r.userId !== userId) || [];
    
    await updateDoc(messageRef, { reactions: updatedReactions });
    return true;
  } catch (error) {
    console.error('Error removing message reaction:', error);
    return false;
  }
};

export const updateTypingStatus = async (chatId: string, userId: string, userName: string, isTyping: boolean): Promise<void> => {
  try {
    const typingRef = doc(db, 'chats', chatId, 'typing', userId);
    
    if (isTyping) {
      await setDoc(typingRef, {
        userId,
        userName,
        isTyping: true,
        timestamp: Date.now()
      });
    } else {
      await deleteDoc(typingRef);
    }
  } catch (error) {
    console.error('Error updating typing status:', error);
  }
};

export const subscribeToTypingStatus = (chatId: string, callback: (typingUsers: TypingStatus[]) => void): (() => void) => {
  const typingCollection = collection(db, 'chats', chatId, 'typing');
  
  return onSnapshot(typingCollection, (snapshot) => {
    const typingUsers: TypingStatus[] = [];
    
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      // Only show typing users from last 10 seconds
      if (Date.now() - data.timestamp < 10000) {
        typingUsers.push({
          userId: doc.id,
          userName: data.userName,
          isTyping: data.isTyping,
          timestamp: data.timestamp
        });
      }
    });
    
    callback(typingUsers);
  });
};

export const searchMessages = async (chatId: string, searchTerm: string): Promise<Message[]> => {
  try {
    const q = query(
      messagesCollection,
      where('chatId', '==', chatId),
      orderBy('timestamp', 'desc')
    );
    
    const snapshot = await getDocs(q);
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
    
    const searchLower = searchTerm.toLowerCase();
    return messages.filter(message => 
      message.content.toLowerCase().includes(searchLower) ||
      message.attachment?.name.toLowerCase().includes(searchLower)
    );
  } catch (error) {
    console.error('Error searching messages:', error);
    return [];
  }
};

export const getUserChats = async (uid: string): Promise<Chat[]> => {
  try {
    const q = query(
      chatsCollection,
      where('participants', 'array-contains', uid),
      orderBy('lastActivity', 'desc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Chat));
  } catch (error) {
    console.error('Error fetching user chats:', error);
    return [];
  }
};

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

export const initializeUserOnlineStatus = (uid: string): (() => void) => {
  // Set user as online when app starts
  updateUserOnlineStatus(uid, true);
  
  // Set user as offline when app is backgrounded or closed
  const handleAppStateChange = () => {
    updateUserOnlineStatus(uid, false);
  };
  
  // This would be connected to app state listener in the actual implementation
  return handleAppStateChange;
};

export const subscribeToUserNotifications = (uid: string, callback: (notifications: Notification[]) => void): (() => void) => {
  const q = query(
    notificationsCollection,
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  
  return onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification));
    callback(notifications);
  });
};

export const getUnreadNotificationsCount = async (uid: string): Promise<number> => {
  try {
    const q = query(
      notificationsCollection,
      where('userId', '==', uid),
      where('isRead', '==', false)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error getting unread notifications count:', error);
    return 0;
  }
};

// =============================================================================
// COURSE MANAGEMENT FUNCTIONS
// =============================================================================

export const getAllCourses = async (): Promise<Course[]> => {
  try {
    const snapshot = await getDocs(coursesCollection);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        code: data.code || '',
        name: data.name || '',
        department: data.department,
        isActive: data.isActive,
        createdAt: data.createdAt
      } as Course;
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    return [];
  }
};

export const getCoursesByDepartment = async (department: string): Promise<Course[]> => {
  try {
    const q = query(
      coursesCollection,
      where('department', '==', department),
      orderBy('code', 'asc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        code: data.code || '',
        name: data.name || '',
        department: data.department,
        isActive: data.isActive,
        createdAt: data.createdAt
      } as Course;
    });
  } catch (error) {
    console.error('Error fetching courses by department:', error);
    return [];
  }
};

export const searchCourses = async (searchTerm: string): Promise<Course[]> => {
  try {
    const snapshot = await getDocs(coursesCollection);
    const allCourses = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        code: data.code || '',
        name: data.name || '',
        department: data.department,
        isActive: data.isActive,
        createdAt: data.createdAt
      } as Course;
    });
    
    const searchLower = searchTerm.toLowerCase();
    return allCourses.filter(course => 
      course.code.toLowerCase().includes(searchLower) ||
      course.name.toLowerCase().includes(searchLower)
    );
  } catch (error) {
    console.error('Error searching courses:', error);
    return [];
  }
};

// =============================================================================
// UTILITY & ANALYTICS FUNCTIONS
// =============================================================================

export const getUserStats = async (uid: string): Promise<{
  totalSessions: number;
  totalGroups: number;
  totalPartners: number;
  averageSessionDuration: number;
}> => {
  try {
    const [sessions, groups] = await Promise.all([
      getUserStudySessions(uid),
      getUserStudyGroups(uid)
    ]);
    
    const completedSessions = sessions.filter(s => s.status === 'completed');
    const totalDuration = completedSessions.reduce((sum, s) => sum + s.duration, 0);
    const averageDuration = completedSessions.length > 0 ? totalDuration / completedSessions.length : 0;
    
    // Get unique study partners from sessions
    const partnerIds = new Set<string>();
    sessions.forEach(session => {
      session.participants.forEach(pid => {
        if (pid !== uid) partnerIds.add(pid);
      });
    });
    
    return {
      totalSessions: completedSessions.length,
      totalGroups: groups.length,
      totalPartners: partnerIds.size,
      averageSessionDuration: averageDuration
    };
  } catch (error) {
    console.error('Error getting user stats:', error);
    return {
      totalSessions: 0,
      totalGroups: 0,
      totalPartners: 0,
      averageSessionDuration: 0
    };
  }
};

export const getStudySessionAnalytics = async (sessionId: string): Promise<{
  participantCount: number;
  duration: number;
  status: string;
  createdAt: number;
}> => {
  try {
    const sessionDoc = await getDoc(doc(db, 'studySessions', sessionId));
    if (!sessionDoc.exists()) {
      throw new Error('Session not found');
    }
    
    const session = sessionDoc.data() as StudySession;
    return {
      participantCount: session.participants.length,
      duration: session.duration,
      status: session.status,
      createdAt: session.createdAt
    };
  } catch (error) {
    console.error('Error getting session analytics:', error);
    throw error;
  }
};

// =============================================================================
// FILE UPLOAD FUNCTIONS
// =============================================================================

export const uploadFile = async (
  file: { uri: string; name: string; type: string; size: number },
  chatId: string,
  userId: string
): Promise<{ downloadURL: string; filePath: string }> => {
  try {
    console.log('📁 Starting file upload:', file.name);
    
    // Create unique file path
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const filePath = `chats/${chatId}/files/${fileName}`;
    
    // Create storage reference
    const storageRef = ref(storage, filePath);
    
    // Convert file URI to blob
    const response = await fetch(file.uri);
    const blob = await response.blob();
    
    // Upload to Firebase Storage
    await uploadBytes(storageRef, blob, {
      contentType: file.type,
      customMetadata: {
        originalName: file.name,
        uploadedBy: userId,
        chatId: chatId,
        size: file.size.toString()
      }
    });
    
    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);
    
    console.log('✅ File uploaded successfully:', downloadURL);
    return { downloadURL, filePath };
  } catch (error) {
    console.error('❌ Error uploading file:', error);
    throw new Error('Failed to upload file');
  }
};

export const deleteFile = async (filePath: string): Promise<boolean> => {
  try {
    const storageRef = ref(storage, filePath);
    await deleteObject(storageRef);
    console.log('✅ File deleted successfully');
    return true;
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    return false;
  }
};

// =============================================================================
// EXPORTS
// =============================================================================

export { 
  db, 
  auth, 
  usersCollection,
  coursesCollection, 
  studyGroupsCollection, 
  studySessionsCollection,
  notificationsCollection,
  chatsCollection,
  messagesCollection,
  invitationsCollection
};