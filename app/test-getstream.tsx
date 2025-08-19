import React, { useState, useEffect } from 'react';
import { View, Text, Button, Alert, StyleSheet } from 'react-native';
import { StreamChat } from 'stream-chat';
import { STREAM_API_KEY, generateUserToken } from '../lib/getstream';

export default function TestGetStreamScreen() {
  const [client, setClient] = useState<StreamChat | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [testMessage, setTestMessage] = useState('');

  const testConnection = async () => {
    try {
      console.log('🔍 Testing GetStream connection...');
      
      // Initialize client
      const streamClient = StreamChat.getInstance(STREAM_API_KEY);
      setClient(streamClient);
      
      // Generate test user token
      const testUserId = 'test_user_' + Date.now();
      const userToken = generateUserToken(testUserId);
      
      if (!userToken) {
        throw new Error('Failed to generate user token');
      }
      
      console.log('✅ Token generated:', userToken.substring(0, 20) + '...');
      
      // Connect user
      await streamClient.connectUser(
        {
          id: testUserId,
          name: 'Test User',
          image: 'https://getstream.io/random_svg/?id=test',
        },
        userToken
      );
      
      setIsConnected(true);
      console.log('✅ User connected successfully!');
      Alert.alert('Success', 'GetStream connection successful!');
      
    } catch (error) {
      console.error('❌ Connection failed:', error);
      Alert.alert('Error', `Connection failed: ${error.message}`);
    }
  };

  const testChannel = async () => {
    if (!client || !isConnected) {
      Alert.alert('Error', 'Please connect first');
      return;
    }
    
    try {
      console.log('🔍 Testing channel creation...');
      
      // Create test channel
      const channel = client.channel('messaging', 'test_channel_' + Date.now(), {
        members: [client.userID || ''],
      });
      
      await channel.watch();
      console.log('✅ Channel created successfully!');
      
      // Send test message
      const message = await channel.sendMessage({
        text: 'Hello from GetStream! 🚀',
      });
      
      setTestMessage(`Message sent: ${message.message.text}`);
      console.log('✅ Test message sent:', message.message.text);
      Alert.alert('Success', 'Channel created and message sent!');
      
    } catch (error) {
      console.error('❌ Channel test failed:', error);
      Alert.alert('Error', `Channel test failed: ${error.message}`);
    }
  };

  const disconnect = async () => {
    if (client) {
      try {
        await client.disconnectUser();
        setIsConnected(false);
        setClient(null);
        setTestMessage('');
        console.log('✅ User disconnected');
        Alert.alert('Success', 'Disconnected from GetStream');
      } catch (error) {
        console.error('❌ Disconnect failed:', error);
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>GetStream Test Screen</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Status:</Text>
        <Text style={[
          styles.statusValue, 
          { color: isConnected ? '#10b981' : '#ef4444' }
        ]}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </Text>
      </View>
      
      {testMessage ? (
        <View style={styles.messageContainer}>
          <Text style={styles.messageLabel}>Last Test:</Text>
          <Text style={styles.messageText}>{testMessage}</Text>
        </View>
      ) : null}
      
      <View style={styles.buttonContainer}>
        {!isConnected ? (
          <Button 
            title="Test Connection" 
            onPress={testConnection}
            color="#0066FF"
          />
        ) : (
          <>
            <Button 
              title="Test Channel & Message" 
              onPress={testChannel}
              color="#10b981"
            />
            <View style={{ height: 16 }} />
            <Button 
              title="Disconnect" 
              onPress={disconnect}
              color="#ef4444"
            />
          </>
        )}
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>What This Tests:</Text>
        <Text style={styles.infoText}>• GetStream API connection</Text>
        <Text style={styles.infoText}>• User authentication</Text>
        <Text style={styles.infoText}>• Channel creation</Text>
        <Text style={styles.infoText}>• Message sending</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#1f2937',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
    color: '#374151',
  },
  statusValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  messageContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  messageLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  messageText: {
    fontSize: 16,
    color: '#1f2937',
    fontStyle: 'italic',
  },
  buttonContainer: {
    marginBottom: 30,
  },
  infoContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1f2937',
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
});
