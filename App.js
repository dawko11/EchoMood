import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, ScrollView, SafeAreaView } from 'react-native';
import { Audio } from 'expo-av';
import { transcribeAudio, analyzeMood } from './aiService';

export default function App() {
  const [recording, setRecording] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [mood, setMood] = useState({ color: '#f7f7f7', emoji: '🎙️', advice: 'Naciśnij i mów...' });

  async function startRecording() {
    try {
      console.log('Proszę o uprawnienia...');
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('Musisz przyznać uprawnienia do mikrofonu!');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      console.log('Start nagrywania...');
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(newRecording);
    } catch (err) {
      console.error('Błąd przy starcie:', err);
    }
  }

  async function stopRecording() {
    console.log('Stop nagrywania...');
    setRecording(null);
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log('Plik zapisany pod:', uri);
      handleAnalysis(uri);
    } catch (err) {
      console.error('Błąd przy zatrzymywaniu:', err);
    }
  }

  async function handleAnalysis(uri) {
    setLoading(true);
    try {
      const text = await transcribeAudio(uri);
      console.log('Tekst:', text);
      
      const result = await analyzeMood(text);
      setMood(result);
      
      setHistory(prev => [{ ...result, text, id: Date.now().toString() }, ...prev]);
    } catch (e) {
      console.error('Błąd analizy:', e);
      setMood({ color: '#ffebee', emoji: '⚠️', advice: 'Błąd połączenia z AI.' });
    }
    setLoading(false);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: mood.color }]}>
      <View style={styles.header}>
        <Text style={styles.emoji}>{mood.emoji}</Text>
        <Text style={styles.advice}>{mood.advice}</Text>
      </View>

      <TouchableOpacity 
        onPress={recording ? stopRecording : startRecording} 
        style={[styles.button, recording && {backgroundColor: '#ff4444'}]}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{recording ? 'STOP' : 'MÓW'}</Text>}
      </TouchableOpacity>

      <View style={styles.historyContainer}>
        <Text style={styles.historyTitle}>Ostatnie wpisy:</Text>
        <ScrollView style={styles.scroll}>
          {history.map(item => (
            <View key={item.id} style={styles.historyItem}>
              <Text style={{fontSize: 28}}>{item.emoji}</Text>
              <View style={{marginLeft: 12, flex: 1}}>
                <Text numberOfLines={1} style={styles.itemText}>{item.text}</Text>
                <Text style={styles.itemSub}>{item.advice}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center' },
  header: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emoji: { fontSize: 80 },
  advice: { fontSize: 18, textAlign: 'center', marginTop: 10, fontWeight: 'bold' },
  button: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  historyContainer: { flex: 1.5, width: '100%', padding: 20, backgroundColor: 'rgba(255,255,255,0.3)', borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  historyTitle: { fontWeight: 'bold', marginBottom: 10 },
  historyItem: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 10, alignItems: 'center' },
  itemText: { fontWeight: 'bold' },
  itemSub: { fontSize: 12, color: '#555' },
  scroll: { flex: 1 }
});