import React from 'react';
import { View, Text, StyleSheet, Image, TextInput, Platform} from 'react-native';

import { WebView } from 'react-native-webview';




export default function Header() {
  const restaurante = [-22.9241, -43.2325];
  const cliente = [-22.9310, -43.2410];
  const htmlMapa = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.css" />
      
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <script src="https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.js"></script>
      
      <style>
        body, html, #map { margin: 0; padding: 0; height: 100%; width: 100%; }
        /* Esconde a caixa de texto com instruções curva-a-curva para limpar a tela */
        .leaflet-routing-container { display: none !important; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var map = L.map('map').setView([${restaurante[0]}, ${restaurante[1]}], 15);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(map);

        // Marcadores personalizados
        L.marker([${restaurante[0]}, ${restaurante[1]}])
          .addTo(map)
          .bindPopup('<b>🍔 Restaurante</b><br>Preparando pedido');

        L.marker([${cliente[0]}, ${cliente[1]}])
          .addTo(map)
          .bindPopup('<b>🏠 Cliente</b><br>Local de entrega');

        // Traça a rota pelas ruas usando o motor gratuito OSRM
        L.Routing.control({
          waypoints: [
            L.latLng(${restaurante[0]}, ${restaurante[1]}),
            L.latLng(${cliente[0]}, ${cliente[1]})
          ],
          router: L.Routing.osrmv1({
            serviceUrl: 'https://router.project-osrm.org/route/v1'
          }),
          lineOptions: {
            styles: [{ color: '#E53935', weight: 5, opacity: 0.8 }]
          },
          createMarker: function() { return null; }, // Evita duplicar os pinos padrão
          addWaypoints: false,
          draggableWaypoints: false,
          fitSelectedRoutes: true
        }).addTo(map);
      </script>
    </body>
    </html>
  `;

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
          <View>
            <iframe
              srcDoc={htmlMapa}
              style={{ marginTop:5, width: 315, height: 200, border: 'none', alignSelf: 'center', borderRadius: 15 }}
              title="Mapa de Entrega"
            />
          </View>

          <TextInput
            style={{
              height: 40, 
              width: 320, 
              borderColor: 'gray', 
              borderWidth: 1, 
              margin: 15,
              marginTop:-5, 
              paddingLeft: 10,
              borderRadius: 20,
              placeholderTextColor: 'gray',  
              }}
              placeholder="Pesquise por seus favoritos"
            />
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  text: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  backgroundAmarelo: {
    alignItems: 'center',
    backgroundColor: '#F9B63C',
    flex: 2,
    width: '100%',
    height: '100%',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    flexDirection: 'column',
  },
  backgroundBranco: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    flex: '80%',
    width: '100%',
    height: '100%',

  },
});