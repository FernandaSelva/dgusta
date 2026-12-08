import React from 'react';
import { View, Text, StyleSheet, Image} from 'react-native';

import { Map } from "@maplibre/maplibre-react-native";

export default function Home() {
  return (
    <View style={styles.container}>
        <View style={styles.backgroundAmarelo}> 
            <View style={{marginTop:35,alignItems:'center', flexDirection:'row', justifyContent:'space-between', width:'100%'}}>
                <Image source={require('../assets/dgusta_logo.svg')} 
                    style={{ marginLeft:20, width: 80, height: 65, alignSelf:'flex-start'}} />
                <View>
                    <Text style={{fontSize: 15, fontWeight: 'bold', alignSelf:'flex-end', marginRight:20}}>Bem-vindo,</Text>
                    <Text style={{fontSize: 12, alignSelf:'flex-end', marginRight:20}}>Visitante Deslogado</Text>
                </View>
            </View>
        </View>
        <View style={styles.backgroundBranco}>
            <Text style={styles.text}>This is the white background section.</Text>
            <Map mapStyle="https://demotiles.maplibre.org/style.json" />
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  backgroundAmarelo: {
    alignItems: 'center',
    backgroundColor: '#F9B63C',
    flex: 1,
    width: '100%',
    height: '100%',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    flexDirection: 'column',
  },
  backgroundBranco: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    flex: 5.5,
    width: '100%',
    height: '100%',
  },
  apiMaps:{

  }
});