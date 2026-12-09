import React from "react";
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
        <MaterialCommunityIcons
          name="silverware-fork-knife"
          size={28}
          color={CORES.laranjaDestaque}
        />
      </View>
      <Text style={estilos.textoLogoGrande}>
        D<Text style={{ color: CORES.laranjaDestaque }}>’</Text>gusta
      </Text>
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
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 3.5,
    borderColor: CORES.azulMarinho,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  textoLogoGrande: {
    fontSize: 34,
    fontWeight: "900",
    color: CORES.azulMarinho,
  },
});
