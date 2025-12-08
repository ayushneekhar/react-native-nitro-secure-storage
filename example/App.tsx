import React, { useState, useCallback } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { NitroSecureStorage } from 'react-native-nitro-secure-storage';

type LogEntry = {
  id: number;
  timestamp: string;
  action: string;
  message: string;
  isError: boolean;
};

function App(): React.JSX.Element {
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback(
    (action: string, message: string, isError = false) => {
      const timestamp = new Date().toLocaleTimeString();
      setLogs(prev => [
        { id: Date.now(), timestamp, action, message, isError },
        ...prev.slice(0, 19), // Keep last 20 logs
      ]);
    },
    [],
  );

  const handleSetItem = useCallback(() => {
    if (!key.trim()) {
      Alert.alert('Error', 'Please enter a key');
      return;
    }
    if (!value.trim()) {
      Alert.alert('Error', 'Please enter a value');
      return;
    }
    try {
      NitroSecureStorage.setItem(key.trim(), value.trim());
      setResult(`✓ Stored "${value.trim()}" for key "${key.trim()}"`);
      addLog('SET', `"${key.trim()}" → "${value.trim()}"`);
    } catch (error: any) {
      setResult(`✗ Error: ${error.message}`);
      addLog('SET', error.message, true);
    }
  }, [key, value, addLog]);

  const handleGetItem = useCallback(() => {
    if (!key.trim()) {
      Alert.alert('Error', 'Please enter a key');
      return;
    }
    try {
      const storedValue = NitroSecureStorage.getItem(key.trim());
      if (storedValue) {
        setResult(`Value: "${storedValue}"`);
        addLog('GET', `"${key.trim()}" → "${storedValue}"`);
      } else {
        setResult(`No value found for key "${key.trim()}"`);
        addLog('GET', `"${key.trim()}" → (empty)`);
      }
    } catch (error: any) {
      setResult(`✗ Error: ${error.message}`);
      addLog('GET', error.message, true);
    }
  }, [key, addLog]);

  const handleRemoveItem = useCallback(() => {
    if (!key.trim()) {
      Alert.alert('Error', 'Please enter a key');
      return;
    }
    try {
      NitroSecureStorage.removeItem(key.trim());
      setResult(`✓ Removed key "${key.trim()}"`);
      addLog('REMOVE', `"${key.trim()}" deleted`);
    } catch (error: any) {
      setResult(`✗ Error: ${error.message}`);
      addLog('REMOVE', error.message, true);
    }
  }, [key, addLog]);

  const handleClear = useCallback(() => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to clear all stored data?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            try {
              NitroSecureStorage.clear();
              setResult('✓ All data cleared');
              addLog('CLEAR', 'All data cleared');
              setKey('');
              setValue('');
            } catch (error: any) {
              setResult(`✗ Error: ${error.message}`);
              addLog('CLEAR', error.message, true);
            }
          },
        },
      ],
    );
  }, [addLog]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerIcon}>🔐</Text>
          <Text style={styles.headerTitle}>Nitro Secure Storage</Text>
          <Text style={styles.headerSubtitle}>Keychain Testing Interface</Text>
        </View>

        {/* Input Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Storage Operations</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>KEY</Text>
            <TextInput
              style={styles.input}
              value={key}
              onChangeText={setKey}
              placeholder="Enter key name..."
              placeholderTextColor="#4a4a5a"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>VALUE</Text>
            <TextInput
              style={styles.input}
              value={value}
              onChangeText={setValue}
              placeholder="Enter value to store..."
              placeholderTextColor="#4a4a5a"
              autoCapitalize="none"
              autoCorrect={false}
              multiline
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.buttonSet]}
              onPress={handleSetItem}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>SET</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.buttonGet]}
              onPress={handleGetItem}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>GET</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.buttonRemove]}
              onPress={handleRemoveItem}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>REMOVE</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.buttonClear]}
              onPress={handleClear}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>CLEAR ALL</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Result Section */}
        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>RESULT</Text>
            <Text
              style={[
                styles.resultText,
                result.startsWith('✗') && styles.resultError,
              ]}
            >
              {result}
            </Text>
          </View>
        )}

        {/* Activity Log */}
        <View style={styles.logCard}>
          <Text style={styles.cardTitle}>Activity Log</Text>
          {logs.length === 0 ? (
            <Text style={styles.logEmpty}>
              No activity yet. Try some operations!
            </Text>
          ) : (
            logs.map(log => (
              <View key={log.id} style={styles.logEntry}>
                <View style={styles.logHeader}>
                  <View
                    style={[
                      styles.logBadge,
                      log.action === 'SET' && styles.logBadgeSet,
                      log.action === 'GET' && styles.logBadgeGet,
                      log.action === 'REMOVE' && styles.logBadgeRemove,
                      log.action === 'CLEAR' && styles.logBadgeClear,
                      log.isError && styles.logBadgeError,
                    ]}
                  >
                    <Text style={styles.logBadgeText}>{log.action}</Text>
                  </View>
                  <Text style={styles.logTime}>{log.timestamp}</Text>
                </View>
                <Text
                  style={[
                    styles.logMessage,
                    log.isError && styles.logMessageError,
                  ]}
                >
                  {log.message}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
    paddingTop: 10,
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b6b7b',
    marginTop: 6,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: '#12121a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1e1e2e',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8b8b9b',
    marginBottom: 18,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5a5a6a',
    marginBottom: 8,
    letterSpacing: 1.5,
  },
  input: {
    backgroundColor: '#08080c',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: '#1e1e2e',
    minHeight: 50,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSet: {
    backgroundColor: '#10b981',
  },
  buttonGet: {
    backgroundColor: '#3b82f6',
  },
  buttonRemove: {
    backgroundColor: '#f59e0b',
  },
  buttonClear: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  resultCard: {
    backgroundColor: '#12121a',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1e1e2e',
  },
  resultLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5a5a6a',
    marginBottom: 10,
    letterSpacing: 1.5,
  },
  resultText: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '500',
  },
  resultError: {
    color: '#ef4444',
  },
  logCard: {
    backgroundColor: '#12121a',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1e1e2e',
  },
  logEmpty: {
    color: '#4a4a5a',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
  logEntry: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a2a',
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  logBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginRight: 10,
  },
  logBadgeSet: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  logBadgeGet: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  logBadgeRemove: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  logBadgeClear: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  logBadgeError: {
    backgroundColor: 'rgba(239, 68, 68, 0.3)',
  },
  logBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  logTime: {
    fontSize: 11,
    color: '#4a4a5a',
  },
  logMessage: {
    fontSize: 14,
    color: '#9a9aaa',
    fontFamily: 'monospace',
  },
  logMessageError: {
    color: '#ef4444',
  },
});

export default App;
