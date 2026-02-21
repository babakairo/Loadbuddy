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
import type { Role } from '../../types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const ROLES: { label: string; value: Role; desc: string }[] = [
  { label: 'Shipper',     value: 'SHIPPER',     desc: 'I want to post loads' },
  { label: 'Transporter', value: 'TRANSPORTER', desc: 'I want to carry loads' },
];

export function RegisterScreen({ navigation }: Props) {
  const setAuth = useAuthStore((s) => s.setAuth);
  const [role, setRole]           = useState<Role>('SHIPPER');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [email, setEmail]         = useState('');
  const [phone, setPhone]         = useState('');
  const [password, setPassword]   = useState('');
  const [loading, setLoading]     = useState(false);

  const handleRegister = async () => {
    if (!firstName || !lastName || !email || !password) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authApi.register({ firstName, lastName, email, phone, password, role });
      const { user, accessToken, refreshToken } = data.data;
      await setAuth(user, accessToken, refreshToken);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Registration failed. Please try again.';
      Alert.alert('Registration Failed', Array.isArray(msg) ? msg.join('\n') : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join LoadBuddy — Zimbabwe's freight marketplace</Text>
        </View>

        <View style={styles.card}>
          {/* Role selector */}
          <Text style={styles.label}>I am a...</Text>
          <View style={styles.roleRow}>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r.value}
                style={[styles.roleCard, role === r.value && styles.roleCardActive]}
                onPress={() => setRole(r.value)}
              >
                <Text style={[styles.roleLabel, role === r.value && styles.roleLabelActive]}>{r.label}</Text>
                <Text style={[styles.roleDesc, role === r.value && styles.roleDescActive]}>{r.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {[
            { label: 'First Name *', value: firstName, onChange: setFirstName, placeholder: 'Tinashe' },
            { label: 'Last Name *',  value: lastName,  onChange: setLastName,  placeholder: 'Moyo' },
            { label: 'Email *',      value: email,     onChange: setEmail,     placeholder: 'you@company.co.zw', keyboard: 'email-address' as const },
            { label: 'Phone',        value: phone,     onChange: setPhone,     placeholder: '+263771...' },
            { label: 'Password *',   value: password,  onChange: setPassword,  placeholder: '••••••••', secure: true },
          ].map(({ label, value, onChange, placeholder, keyboard, secure }) => (
            <View key={label} style={styles.field}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={Colors.gray[400]}
                value={value}
                onChangeText={onChange}
                keyboardType={keyboard}
                autoCapitalize={keyboard === 'email-address' ? 'none' : 'words'}
                secureTextEntry={secure}
              />
            </View>
          ))}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={Colors.white} />
              : <Text style={styles.buttonText}>Create Account</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkRow} onPress={() => navigation.goBack()}>
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.link}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, padding: 20, paddingTop: 60 },
  header: { marginBottom: 24 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.gray[900] },
  subtitle: { fontSize: 13, color: Colors.gray[500], marginTop: 4 },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: 24, elevation: 3 },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  roleCard: {
    flex: 1, borderWidth: 2, borderColor: Colors.gray[200],
    borderRadius: 10, padding: 12,
  },
  roleCardActive: { borderColor: Colors.brand[700], backgroundColor: Colors.brand[50] },
  roleLabel: { fontSize: 14, fontWeight: '700', color: Colors.gray[700] },
  roleLabelActive: { color: Colors.brand[700] },
  roleDesc: { fontSize: 11, color: Colors.gray[500], marginTop: 2 },
  roleDescActive: { color: Colors.brand[600] },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.gray[700], marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: Colors.gray[200], borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: Colors.gray[900],
  },
  button: { backgroundColor: Colors.brand[700], borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  linkRow: { marginTop: 16, alignItems: 'center' },
  linkText: { fontSize: 13, color: Colors.gray[500] },
  link: { color: Colors.brand[700], fontWeight: '700' },
});
