import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
  <view style={styles.backgroundAmarelo}>  
    <View>
      <Text></Text>
      <StatusBar style="auto" />
    </View>
  </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundAmarelo: {
    backgroundColor: '#FFFF00',
    flex: 1,
  },
});
