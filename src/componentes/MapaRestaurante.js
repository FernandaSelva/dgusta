import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { WebView } from 'react-native-webview';

const ESTILO_MAPA = 'https://tiles.openfreemap.org/styles/liberty';

export default function MapaRestaurante({
  latitude,
  longitude,
  zoom = 14,
  id = 'restaurante',
}) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const nivelZoom = Number(zoom);

  const coordenadasValidas =
    latitude !== null &&
    latitude !== undefined &&
    String(latitude).trim() !== '' &&
    longitude !== null &&
    longitude !== undefined &&
    String(longitude).trim() !== '' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  if (!coordenadasValidas) {
    return (
      <View style={estilos.cartao}>
        <Text style={estilos.textoErro}>
          Localização indisponível.
        </Text>
      </View>
    );
  }

  const htmlMapa = `
    <!DOCTYPE html>
    <html lang="pt-BR">

      <head>
        <meta charset="UTF-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
        />

        <link
          href="https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.css"
          rel="stylesheet"
        />

        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          html,
          body,
          #map {
            width: 100%;
            height: 100%;
            overflow: hidden;
          }

          body {
           
  background-color: transparent;

          }

          .pino {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background-color: #E91E63;
            border: 3px solid #FFFFFF;
            box-shadow: 0 2px 6px rgba(0,0,0,0.35);
          }

          #mensagem {
            position: absolute;
            display: none;
            inset: 0;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: #E8EDF0;
            color: #333333;
            font-family: Arial, sans-serif;
            text-align: center;
            font-size: 14px;
          }
        </style>
      </head>

      <body>

        <div id="map"></div>

        <div id="mensagem"></div>

        <script src="https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.js"></script>

        <script>
          (function () {

            const latitude = ${JSON.stringify(lat)};
            const longitude = ${JSON.stringify(lng)};
            const zoom = ${JSON.stringify(
              Number.isFinite(nivelZoom) ? nivelZoom : 14
            )};

            const estilo = ${JSON.stringify(ESTILO_MAPA)};
            const identificador = ${JSON.stringify(String(id))};

            if (!window.maplibregl) {
              document.getElementById('mensagem').style.display = 'flex';

              document.getElementById('mensagem').innerText =
                'Não foi possível carregar o mapa. Verifique sua conexão com a internet.';

              return;
            }

            const mapa = new maplibregl.Map({
              container: 'map',
              style: estilo,
              center: [longitude, latitude],
              zoom: zoom,
              attributionControl: true
            });

            const elementoPino = document.createElement('div');

            elementoPino.className = 'pino';
            elementoPino.title = identificador;

            new maplibregl.Marker({
              element: elementoPino
            })
              .setLngLat([longitude, latitude])
              .addTo(mapa);

            mapa.addControl(
              new maplibregl.NavigationControl({
                showCompass: false
              }),
              'top-right'
            );

            mapa.on('error', function (erro) {
              console.warn('Erro no mapa:', erro.error || erro);
            });

          })();
        </script>

      </body>
    </html>
  `;

  return (
    <View style={estilos.cartao}>

      <WebView
        style={estilos.mapa}
        source={{ html: htmlMapa }}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scrollEnabled={false}
        nestedScrollEnabled={false}
        startInLoadingState={true}
        overScrollMode="never"
        onError={(erro) => {
          console.log('Erro ao carregar WebView:', erro.nativeEvent);
        }}
      />

    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },

  mapa: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  textoErro: {
    color: '#555555',
    textAlign: 'center',
    padding: 20,
  },
});