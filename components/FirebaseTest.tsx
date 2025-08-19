import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { db } from '../firebaseConfig';
import { addDoc, collection, getDocs } from 'firebase/firestore';

export default function FirebaseTest() {
  const [status, setStatus] = useState<string>('Idle');
  const [count, setCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const runTest = async () => {
    setStatus('Running...');
    setError(null);
    try {
      // Add two example documents per Firebase docs
      await addDoc(collection(db, 'users'), {
        first: 'Ada',
        last: 'Lovelace',
        born: 1815,
      });
      await addDoc(collection(db, 'users'), {
        first: 'Alan',
        middle: 'Mathison',
        last: 'Turing',
        born: 1912,
      });

      // Read back all docs in users collection
      const snap = await getDocs(collection(db, 'users'));
      setCount(snap.size);
      setStatus('Success');
    } catch (e: any) {
      setStatus('Failed');
      setError(e?.message ?? 'Unknown error');
    }
  };

  useEffect(() => {
    runTest();
  }, []);

  return (
    <View
      style={{
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
      }}
    >
      <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Firestore Test</Text>
      <Text style={{ marginBottom: 4 }}>{`Status: ${status}`}</Text>
      <Text style={{ marginBottom: 4 }}>{`Users docs: ${count}`}</Text>
      {error ? <Text style={{ color: '#dc2626' }}>{`Error: ${error}`}</Text> : null}
      <TouchableOpacity
        onPress={runTest}
        style={{ marginTop: 10, backgroundColor: '#002147', padding: 10, borderRadius: 6 }}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>Run Firestore Test</Text>
      </TouchableOpacity>
    </View>
  );
}
