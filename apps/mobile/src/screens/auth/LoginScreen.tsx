import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { authApi } from '../../api/auth.api';
import { useAuthStore } from '../../store/authStore';
import { Colors } from '../../constants/colors';
import { AuthStackParamList } from '../../navigation/AuthStack';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authApi.login({ email: email.trim(), password });
      const { user, accessToken, refreshToken } = data.data;
      await setAuth(user, accessToken, refreshToken);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Login failed. Please try again.';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>LB</Text>
          </View>
          <Text style={styles.title}>LoadBuddy</Text>
          <Text style={styles.subtitle}>Zimbabwe Logistics Marketplace</Text>
        </View>

        {/* Form */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign in to your account</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="you@company.co.zw"
              placeholderTextColor={Colors.gray[400]}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={Colors.gray[400]}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={Colors.white} />
              : <Text style={styles.buttonText}>Sign In</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.linkText}>
              Don't have an account? <Text style={styles.link}>Create account</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Demo credentials */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Demo credentials</Text>
          <Text style={styles.demoLine}>Shipper: tinashe@agroexports.co.zw</Text>
          <Text style={styles.demoLine}>Transporter: tatenda@fastfreight.co.zw</Text>
          <Text style={styles.demoLine}>Admin: admin@loadbuddy.co.zw</Text>
          <Text style={styles.demoPassword}>Shipper@1234! / Transporter@1234! / Admin@1234!</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  header: { alignItems: 'center', marginBottom: 28 },
  logoBox: {
    width: 64, height: 64, borderRadius: 16,
    backgroundColor: Colors.brand[700],
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  logoText: { color: Colors.white, fontSize: 22, fontWeight: '800' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.gray[900] },
  subtitle: { fontSize: 13, color: Colors.gray[500], marginTop: 4 },
  card: {
    backgroundColor: Colors.white, borderRadius: 16,
    padding: 24, shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08,
    shadowRadius: 4, elevation: 3,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: Colors.gray[900], marginBottom: 20 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.gray[700], marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: Colors.gray[200], borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: Colors.gray[900], backgroundColor: Colors.white,
  },
  button: {
    backgroundColor: Colors.brand[700], borderRadius: 10,
    paddingVertical: 14, alignItems: 'center', marginTop: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  linkRow: { marginTop: 16, alignItems: 'center' },
  linkText: { fontSize: 13, color: Colors.gray[500] },
  link: { color: Colors.brand[700], fontWeight: '700' },
  demoBox: {
    marginTop: 20, backgroundColor: Colors.brand[50],
    borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: Colors.brand[100],
  },
  demoTitle: { fontSize: 12, fontWeight: '700', color: Colors.brand[800], marginBottom: 6 },
  demoLine:  { fontSize: 11, color: Colors.brand[700], fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  demoPassword: { fontSize: 11, color: Colors.brand[600], marginTop: 4 },
});
