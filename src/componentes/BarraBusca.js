import React from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CORES } from "../tema/cores";

export default function BarraBusca({ textoDica, valor, aoAlterarTexto }) {
  return (
    <View style={estilos.container}>
      <TextInput
        style={estilos.campoTexto}
        placeholder={textoDica}
        placeholderTextColor={CORES.textoSuave}
        value={valor}
        onChangeText={aoAlterarTexto}
      />
      <Ionicons name="search-outline" size={20} color={CORES.textoSuave} />
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F7F2",
    borderWidth: 1,
    borderColor: "#D6D0C4",
    borderRadius: 25,
    paddingHorizontal: 18,
    height: 44,
    marginHorizontal: 20,
    marginVertical: 12,
  },
  campoTexto: {
    flex: 1,
    fontSize: 14,
    color: CORES.textoEscuro,
  },
});
