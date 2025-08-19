# 🗄️ **Study Buddy App - Complete Database Functions Reference**

## **📊 Database Overview**
- **Collections:** 8 main collections with full CRUD operations
- **Functions:** 40+ database functions covering all app features
- **Real-time:** Live updates for notifications, chat, and user status
- **Type Safety:** Full TypeScript integration with proper interfaces

---

## **👥 USER PROFILE FUNCTIONS**

### **Core Profile Management**
- `getUserProfile(uid)` - Fetch user profile by UID
- `createUserProfile(uid, profileData)` - Create new user profile
- `updateUserProfile(uid, updates)` - Update existing profile
- `updateUserOnlineStatus(uid, isOnline)` - Update online status

### **Profile Data Structure**
```typescript
interface UserProfile {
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
```

---

## **🔍 STUDY PARTNER MATCHING FUNCTIONS**

### **Partner Discovery**
- `getStudyPartners(userCourses, excludeUid, limitCount)` - Find study partners
- **Features:**
  - Excludes current user automatically
  - Sorts by online status first
  - Prioritizes users with more matching courses
  - Returns top matches based on limit

### **Matching Algorithm**
- Filters users by shared courses
- Considers study preferences
- Respects department boundaries
- Real-time online status

---

## **👥 STUDY GROUPS FUNCTIONS**

### **Group Management**
- `createStudyGroup(groupData)` - Create new study group
- `getUserStudyGroups(uid)` - Get user's groups
- `joinStudyGroup(groupId, uid)` - Join existing group
- `leaveStudyGroup(groupId, uid)` - Leave group
- `updateStudyGroup(groupId, updates)` - Edit group details
- `deleteStudyGroup(groupId)` - Delete group

### **Group Data Structure**
```typescript
interface StudyGroup {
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
```

---

## **📚 STUDY SESSIONS FUNCTIONS**

### **Session Management**
- `createStudySession(sessionData)` - Create new session
- `getUserStudySessions(uid)` - Get user's sessions
- `updateStudySession(sessionId, updates)` - Edit session
- `joinStudySession(sessionId, uid)` - Join session
- `leaveStudySession(sessionId, uid)` - Leave session
- `cancelStudySession(sessionId)` - Cancel session
- `completeStudySession(sessionId)` - Mark as completed

### **Session Data Structure**
```typescript
interface StudySession {
  id: string;
  createdBy: string;
  participants: string[];
  title: string;
  description: string;
  subject: string;
  scheduledTime: number;
  duration: number; // minutes
  location: string;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  chatRoomId?: string;
  createdAt: number;
  updatedAt: number;
}
```

---

## **🔔 NOTIFICATIONS FUNCTIONS**

### **Notification System**
- `createNotification(notificationData)` - Create new notification
- `getUserNotifications(uid, limitCount)` - Get user notifications
- `markNotificationAsRead(notificationId)` - Mark as read
- `subscribeToUserNotifications(uid, callback)` - Real-time updates
- `getUnreadNotificationsCount(uid)` - Count unread notifications

### **Notification Types**
- `new_message` - New chat message
- `study_session` - Session updates
- `match_found` - New study partner
- `group_invite` - Group invitations
- `session_reminder` - Session reminders

---

## **📩 INVITATIONS FUNCTIONS**

### **Invitation Management**
- `createInvitation(invitationData)` - Send invitation
- `getUserInvitations(uid)` - Get user's invitations
- `updateInvitationStatus(invitationId, status)` - Accept/decline

### **Invitation Types**
- `study_session` - Study session invitations
- `study_group` - Group membership invitations

---

## **💬 CHAT & MESSAGING FUNCTIONS**

### **Chat Management**
- `createChat(chatData)` - Create new chat room
- `getOrCreateDirectChat(user1Id, user2Id)` - Get/create direct chat
- `getUserChats(uid)` - Get user's chat list

### **Messaging**
- `sendMessage(messageData)` - Send message
- `getChatMessages(chatId, limitCount)` - Get chat history
- `subscribeToChat(chatId, callback)` - Real-time messages
- `markMessagesAsRead(chatId, userId)` - Mark as read

### **Chat Types**
- `direct` - One-on-one conversations
- `group` - Group discussions

---

## **📖 COURSE MANAGEMENT FUNCTIONS**

### **Course Operations**
- `getAllCourses()` - Get all available courses
- `getCoursesByDepartment(department)` - Filter by department
- `searchCourses(searchTerm)` - Search courses by name/code

### **Course Data Structure**
```typescript
interface Course {
  id?: string;
  code: string;
  name: string;
  department?: string;
  isActive?: boolean;
  createdAt?: number;
}
```

---

## **📊 ANALYTICS & UTILITY FUNCTIONS**

### **User Statistics**
- `getUserStats(uid)` - Comprehensive user analytics
  - Total completed sessions
  - Total study groups
  - Total study partners
  - Average session duration

### **Session Analytics**
- `getStudySessionAnalytics(sessionId)` - Session-specific metrics
  - Participant count
  - Duration
  - Status
  - Creation time

### **Online Status Management**
- `initializeUserOnlineStatus(uid)` - Setup online status tracking

---

## **🔐 SECURITY & ACCESS CONTROL**

### **Firestore Security Rules**
- Users can only modify their own profiles
- Session participants can access session data
- Chat participants can access chat data
- Invitation senders/receivers can access invitations
- Courses are read-only for all authenticated users

### **Data Validation**
- All functions include proper error handling
- Type safety enforced throughout
- Input validation for critical operations

---

## **⚡ PERFORMANCE FEATURES**

### **Optimized Queries**
- Proper database indexes for all query patterns
- Efficient filtering and sorting
- Batch operations for bulk updates
- Real-time subscriptions with proper cleanup

### **Caching Strategy**
- Smart data fetching
- Minimal redundant queries
- Efficient data updates

---

## **🚀 USAGE EXAMPLES**

### **Creating a Study Session**
```typescript
const sessionId = await createStudySession({
  createdBy: currentUser.uid,
  participants: [currentUser.uid, partnerId],
  title: "Math Study Session",
  description: "Let's work on calculus problems",
  subject: "Mathematics",
  scheduledTime: Date.now() + 86400000, // Tomorrow
  duration: 120, // 2 hours
  location: "Library Study Room 3"
});
```

### **Finding Study Partners**
```typescript
const partners = await getStudyPartners(
  userCourses, 
  currentUser.uid, 
  5
);
```

### **Real-time Chat Subscription**
```typescript
const unsubscribe = subscribeToChat(chatId, (messages) => {
  setMessages(messages);
});

// Cleanup on component unmount
return unsubscribe;
```

---

## **📝 IMPLEMENTATION NOTES**

### **Database Initialization**
- Courses are automatically seeded on first app launch
- Sample data cleanup functions available
- Proper error handling for all operations

### **Real-time Features**
- Online status updates
- Live notification delivery
- Real-time chat messages
- Live session updates

### **Error Handling**
- Comprehensive try-catch blocks
- Meaningful error messages
- Graceful fallbacks
- User-friendly error states

---

## **✅ COMPLETION STATUS**

**Database Layer:** 🟢 **100% COMPLETE**
- All core functions implemented
- Full TypeScript integration
- Comprehensive error handling
- Real-time capabilities
- Security rules configured
- Performance optimized

**Ready for:** 🚀 **Full App Development**
- UI components can now use real data
- All features have database support
- Real-time updates implemented
- Scalable architecture ready

---

*This database layer provides everything needed to build a fully functional Study Buddy app with real-time collaboration, comprehensive user management, and robust data persistence.*


