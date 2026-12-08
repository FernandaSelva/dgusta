import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
  <View style={styles.backgroundAmarelo}>  
    <View>
      <Text>Thierry</Text>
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
    backgroundColor: '#ffd102',
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
