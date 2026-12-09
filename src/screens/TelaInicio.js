import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import BarraBusca from "../componentes/BarraBusca";
import { LISTA_FAVORITOS } from "../dados/dadosSimulados";
import { CORES } from "../tema/cores";

export default function TelaInicio({ aoSelecionarItem }) {
  const [busca, setBusca] = useState("");

  const itensFiltrados = LISTA_FAVORITOS.filter((item) =>
    item.titulo.toLowerCase().includes(busca.toLowerCase()),
  );

  return (
    <ScrollView
      style={estilos.container}
      contentContainerStyle={{ paddingBottom: 110 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={estilos.cartaoMapa}>
        <View style={estilos.aguaMapa} />
        <View style={estilos.parqueMapa} />
        <View style={estilos.ruaHorizontalMapa} />
        <View style={estilos.ruaDiagonalMapa} />
        <View style={estilos.envoltorioPino}>
          <Ionicons name="location-sharp" size={40} color="#E91E63" />
        </View>
      </View>

      <BarraBusca
        textoDica="Busque seus favoritos..."
        valor={busca}
        aoAlterarTexto={setBusca}
      />

      <View style={estilos.listaEnvoltorio}>
        {itensFiltrados.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.9}
            style={estilos.sombraCartao}
            onPress={() => aoSelecionarItem && aoSelecionarItem(item)}
          >
            <ImageBackground
              source={{ uri: item.imagem }}
              style={estilos.imagemCartao}
              imageStyle={{ borderRadius: 16 }}
            >
              <LinearGradient
                colors={["rgba(0,0,0,0.55)", "transparent", "rgba(0,0,0,0.65)"]}
                style={estilos.sobreposicaoGradiente}
              >
                <View>
                  <Text style={estilos.tituloCartao}>{item.titulo}</Text>
                  <View style={estilos.linhaAvaliacao}>
                    <Text style={estilos.textoAvaliacao}>{item.avaliacao}</Text>
                    <Ionicons name="star" size={14} color={CORES.estrela} />
                  </View>
                </View>

                <View style={estilos.linhaLocalizacao}>
                  <Ionicons name="location-outline" size={14} color="#FFF" />
                  <View style={{ marginLeft: 4 }}>
                    <Text style={estilos.textoLocalizacao}>
                      {item.localizacao}
                    </Text>
                    <Text style={estilos.textoDistancia}>{item.distancia}</Text>
                  </View>
                </View>
              </LinearGradient>
            </ImageBackground>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -12,
  },
  cartaoMapa: {
    height: 155,
    marginHorizontal: 26,
    marginTop: -18,
    borderRadius: 14,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  aguaMapa: {
    position: "absolute",
    left: -20,
    top: 20,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#90CAF9",
  },
  parqueMapa: {
    position: "absolute",
    left: 70,
    top: 0,
    width: 85,
    height: 75,
    backgroundColor: "#8BC34A",
  },
  ruaHorizontalMapa: {
    position: "absolute",
    top: 85,
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: "#FFFFFF",
  },
  ruaDiagonalMapa: {
    position: "absolute",
    left: 115,
    top: -10,
    width: 8,
    height: 180,
    backgroundColor: "#FBC02D",
    transform: [{ rotate: "16deg" }],
  },
  envoltorioPino: {
    position: "absolute",
    top: 22,
    right: 85,
  },
  listaEnvoltorio: {
    paddingHorizontal: 28,
    gap: 16,
  },
  sombraCartao: {
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  imagemCartao: {
    height: 145,
    width: "100%",
    justifyContent: "space-between",
  },
  sobreposicaoGradiente: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    justifyContent: "space-between",
  },
  tituloCartao: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "800",
  },
  linhaAvaliacao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  textoAvaliacao: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
  },
  linhaLocalizacao: {
    flexDirection: "row",
    alignItems: "center",
  },
  textoLocalizacao: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "700",
  },
  textoDistancia: {
    color: "#E0E0E0",
    fontSize: 9,
  },
});
