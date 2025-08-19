import React, { useMemo, useState } from 'react';
import { View, TextInput, StyleSheet, KeyboardAvoidingView, Platform, StatusBar, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { auth } from '../firebaseConfig';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { useColorScheme } from '~/lib/useColorScheme';

function isAllowedUgEmail(email: string): boolean {
  return /^[A-Za-z0-9._%+-]+@st\.ug\.edu\.gh$/i.test(email.trim());
}

export default function Auth() {
  const router = useRouter();
  const { colorScheme, colors } = useColorScheme();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helper, setHelper] = useState<string | null>(null);

  const emailValid = useMemo(() => isAllowedUgEmail(email), [email]);
  const passwordValid = password.length >= 6;
  const confirmValid = mode === 'signin' ? true : password === confirm && confirm.length >= 6;
  const formValid = emailValid && passwordValid && confirmValid && (mode === 'signin' || fullName.trim().length > 1);

  function getFriendlyAuthError(code?: string, message?: string): string {
    switch (code) {
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/email-already-in-use':
        return 'An account already exists with this email.';
      case 'auth/weak-password':
        return 'Password is too weak. Use at least 6 characters.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
        return 'Incorrect email or password.';
      case 'auth/user-not-found':
        return 'No account found with that email.';
      default:
        return message ?? 'Authentication failed';
    }
  }

  const onSubmit = () => {
    setLoading(true);
    setError(null);
    setHelper(null);
    if (!formValid) {
      setLoading(false);
      return;
    }

    if (mode === 'signin') {
      signInWithEmailAndPassword(auth, email.trim(), password)
        .then(() => {
          router.replace('/(tabs)/home');
        })
        .catch((error: any) => {
          setError(getFriendlyAuthError(error?.code, error?.message));
        })
        .finally(() => setLoading(false));
      return;
    }

    // Strictly follow: create an account using createUserWithEmailAndPassword
    createUserWithEmailAndPassword(auth, email.trim(), password)
      .then((userCredential) => {
        const user = userCredential.user;
        if (fullName.trim()) {
          return updateProfile(user, { displayName: fullName.trim() });
        }
      })
      .then(() => {
        router.replace({ pathname: '/profile-setup', params: { name: fullName } });
      })
      .catch((error: any) => {
        setError(getFriendlyAuthError(error?.code, error?.message));
      })
      .finally(() => setLoading(false));
  };

  const onForgot = async () => {
    try {
      setError(null);
      if (!emailValid) {
        setHelper('Enter your @st.ug.edu.gh email to reset password');
        return;
      }
      setLoading(true);
      await sendPasswordResetEmail(auth, email.trim());
      setHelper('Password reset email sent. Check your inbox.');
    } catch (e: any) {
      setError(e?.message ?? 'Unable to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" />
      <ScrollView
        style={{ backgroundColor: colors.root }}
        contentContainerStyle={[styles.container]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 6 }}>
          <Text variant="title1" className="text-center" style={{ color: colors.foreground }}>
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </Text>
          <Text variant="subhead" className="text-center" style={{ color: colors.grey }}>
            {mode === 'signin' ? 'Sign in to continue your study journey' : 'Sign up to start finding study partners'}
          </Text>
        </View>

        {mode === 'signup' && (
          <View style={styles.inputGroup}>
            <Text variant="subhead" className="mb-1" style={{ color: colors.foreground }}>
              Full name
            </Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g., Ama Mensah"
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.grey5, color: colors.foreground }]}
              placeholderTextColor={colors.grey}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text variant="subhead" className="mb-1" style={{ color: colors.foreground }}>
            Student Email
          </Text>
          <TextInput
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (helper) setHelper(null);
            }}
            placeholder="Enter your student email"
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.grey5, color: colors.foreground }, !emailValid && email.length > 0 ? styles.inputError : undefined]}
            placeholderTextColor={colors.grey}
            returnKeyType="next"
          />
          {(!emailValid && email.length > 0) && !helper && (
            <Text variant="caption1" className="mt-1" style={{ color: '#dc3545' }}>
              Use your @st.ug.edu.gh email address
            </Text>
          )}
          {helper && (
            <Text variant="caption1" className="mt-1" color="tertiary">
              {helper}
            </Text>
          )}
        </View>

        <View style={[styles.inputGroup, mode === 'signin' && styles.afterLastInputSpacing]}>
          <Text variant="subhead" className="mb-1" style={{ color: colors.foreground }}>
            Password
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.grey5, color: colors.foreground }, !passwordValid && password.length > 0 ? styles.inputError : undefined]}
            placeholderTextColor={colors.grey}
            returnKeyType={mode === 'signin' ? 'go' : 'next'}
            onSubmitEditing={() => { if (mode === 'signin' && formValid) onSubmit(); }}
          />
        </View>

        {mode === 'signup' && (
          <View style={[styles.inputGroup, styles.afterLastInputSpacing]}>
            <Text variant="subhead" className="mb-1" style={{ color: colors.foreground }}>
              Confirm password
            </Text>
            <TextInput
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Re-enter password"
              secureTextEntry
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.grey5, color: colors.foreground }, !confirmValid && confirm.length > 0 ? styles.inputError : undefined]}
              placeholderTextColor={colors.grey}
              returnKeyType="go"
              onSubmitEditing={() => { if (formValid) onSubmit(); }}
            />
          </View>
        )}

        <Button
          className={`w-full rounded-2xl py-4 ios:py-3 bg-[#ffb81c] dark:bg-[#ffb81c] ${
            loading || !formValid ? 'opacity-70' : ''
          }`}
          variant="plain"
          android_ripple={loading || !formValid ? undefined : { color: 'rgba(0,0,0,0.08)', borderless: false }}
          onPress={loading || !formValid ? undefined : onSubmit}
          accessible
          accessibilityRole="button"
          accessibilityLabel={mode === 'signin' ? 'Sign In' : 'Create Account'}
          accessibilityState={{ disabled: loading || !formValid }}
          style={{ shadowColor: '#000', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 1 }, shadowRadius: 2, elevation: 2 }}
        >
          <Text className="font-semibold" style={{ color: '#002147' }}>
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </Text>
        </Button>

        <View style={{ marginTop: 14, alignItems: 'center', gap: 10 }}>
          <Button
            variant="plain"
            className="py-2 px-2"
            onPress={onForgot}
            accessibilityRole="button"
            accessibilityLabel="Forgot Password"
            disabled={loading}
          >
            <Text className="underline font-semibold" color="primary">Forgot Password?</Text>
          </Button>

          {mode === 'signin' ? (
            <Button
              variant="plain"
              className="py-2 px-2"
              onPress={() => { setMode('signup'); setError(null); setHelper(null); }}
              accessibilityRole="button"
              accessibilityLabel="Go to Sign Up"
            >
              <Text className="underline font-semibold" color="primary">Don't have an account? Sign Up</Text>
            </Button>
          ) : (
            <Button
              variant="plain"
              className="py-2 px-2"
              onPress={() => { setMode('signin'); setError(null); setHelper(null); }}
              accessibilityRole="button"
              accessibilityLabel="Go to Sign In"
            >
              <Text className="underline font-semibold" color="primary">Already have an account? Sign In</Text>
            </Button>
          )}
        </View>

        {error && (
          <Text variant="caption1" className="text-center mt-2" style={{ color: '#dc3545' }}>
            {error}
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 40, paddingBottom: 32, gap: 12 },
  inputGroup: { marginTop: 12 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  inputError: { borderColor: '#dc3545' },
  afterLastInputSpacing: { marginBottom: 20 },
});