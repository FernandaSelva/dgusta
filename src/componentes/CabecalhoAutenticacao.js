import React from "react";
import LogoDgusta from "../../assets/dgusta_logo.svg";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { CORES } from "../tema/cores";

export default function CabecalhoAutenticacao({ aoVoltar }) {
  return (
    <View style={estilos.faixaSuperior}>
      <TouchableOpacity style={estilos.botaoVoltar} onPress={aoVoltar}>
        <Ionicons name="arrow-back" size={24} color={CORES.azulMarinho} />
      </TouchableOpacity>

      <View style={estilos.caixaLogoGrande}>
        <LogoDgusta width={200} height={120} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  faixaSuperior: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 20,
    backgroundColor: CORES.primaria,
  },
  botaoVoltar: {
    position: "absolute",
    top: 48,
    left: 20,
    padding: 4,
  },
  caixaLogoGrande: {
    width: 200,
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  textoLogoGrande: {
    fontSize: 34,
    fontWeight: "900",
    color: CORES.azulMarinho,
  },
});
