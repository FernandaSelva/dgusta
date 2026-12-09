import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { CORES } from "../tema/cores";

export default function Cabecalho({ estaLogado, nomeUsuario, aoClicarPerfil }) {
  return (
    <View style={estilos.containerCabecalho}>
      <View style={estilos.envoltorioLogo}>
        <View style={estilos.seloLogo}>
          <MaterialCommunityIcons
            name="silverware-fork-knife"
            size={16}
            color={CORES.laranjaDestaque}
          />
        </View>
        <Text style={estilos.textoLogo}>
          D<Text style={{ color: CORES.laranjaDestaque }}>’</Text>gusta
        </Text>
      </View>

      <View style={estilos.secaoDireita}>
        {estaLogado && (
          <TouchableOpacity style={estilos.botaoNotificacao}>
            <Ionicons
              name="notifications-outline"
              size={24}
              color={CORES.textoEscuro}
            />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={estilos.secaoUsuario} onPress={aoClicarPerfil}>
          <View style={estilos.textosBoasVindas}>
            <Text style={estilos.tituloBoasVindas}>Bem-vindo,</Text>
            <Text style={estilos.subtituloBoasVindas} numberOfLines={1}>
              {estaLogado
                ? nomeUsuario || "Usuário Logado"
                : "Visitante Deslogado"}
            </Text>
          </View>
          <Ionicons
            name="person-circle-outline"
            size={42}
            color={CORES.textoEscuro}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  containerCabecalho: {
    backgroundColor: CORES.primaria,
    paddingTop: 48,
    paddingBottom: 24,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  envoltorioLogo: {
    flexDirection: "row",
    alignItems: "center",
  },
  seloLogo: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2.5,
    borderColor: CORES.azulMarinho,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  textoLogo: {
    fontSize: 26,
    fontWeight: "900",
    color: CORES.azulMarinho,
    letterSpacing: -0.5,
  },
  secaoDireita: {
    flexDirection: "row",
    alignItems: "center",
  },
  botaoNotificacao: {
    marginRight: 10,
  },
  secaoUsuario: {
    flexDirection: "row",
    alignItems: "center",
  },
  textosBoasVindas: {
    alignItems: "flex-end",
    marginRight: 6,
    maxWidth: 115,
  },
  tituloBoasVindas: {
    fontSize: 13,
    fontWeight: "700",
    color: CORES.textoEscuro,
  },
  subtituloBoasVindas: {
    fontSize: 11,
    color: CORES.textoEscuro,
  },
});
