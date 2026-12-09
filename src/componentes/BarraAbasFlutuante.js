import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { CORES } from "../tema/cores";

export default function BarraAbasFlutuante({ abaAtiva, aoSelecionarAba }) {
  const abas = [
    { chave: "inicio", bibliotecaIcone: "Ionicons", nomeIcone: "star-outline" },
    {
      chave: "pratos",
      bibliotecaIcone: "MaterialCommunityIcons",
      nomeIcone: "silverware-fork-knife",
    },
    {
      chave: "restaurantes",
      bibliotecaIcone: "MaterialCommunityIcons",
      nomeIcone: "bowl-mix-outline",
    },
  ];

  return (
    <View style={estilos.envoltorio}>
      <BlurView intensity={65} tint="light" style={estilos.containerDesfoque}>
        {abas.map((aba) => {
          const estaAtiva = abaAtiva === aba.chave;
          return (
            <TouchableOpacity
              key={aba.chave}
              style={[estilos.itemAba, estaAtiva && estilos.circuloAbaAtiva]}
              onPress={() => aoSelecionarAba(aba.chave)}
              activeOpacity={0.8}
            >
              {aba.bibliotecaIcone === "Ionicons" ? (
                <Ionicons
                  name={aba.nomeIcone}
                  size={24}
                  color={estaAtiva ? CORES.textoEscuro : "#5C5852"}
                />
              ) : (
                <MaterialCommunityIcons
                  name={aba.nomeIcone}
                  size={24}
                  color={estaAtiva ? CORES.textoEscuro : "#5C5852"}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </BlurView>
    </View>
  );
}

const estilos = StyleSheet.create({
  envoltorio: {
    position: "absolute",
    bottom: 24,
    left: 42,
    right: 42,
    borderRadius: 35,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.65)",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  containerDesfoque: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "rgba(215, 210, 200, 0.55)",
  },
  itemAba: {
    width: 52,
    height: 44,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  circuloAbaAtiva: {
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.9)",
  },
});
