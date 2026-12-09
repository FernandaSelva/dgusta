import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CabecalhoAutenticacao from "../componentes/CabecalhoAutenticacao";
import { CORES } from "../tema/cores";

export default function TelaCadastro({ aoCadastrarSucesso, aoIrParaLogin }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const lidarCadastro = () => {
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      Alert.alert("Atenção", "Preencha todos os campos obrigatórios.");
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert(
        "Senhas diferentes",
        "A senha e a confirmação devem ser iguais.",
      );
      return;
    }

    aoCadastrarSucesso({
      nome: nome.trim(),
      email: email.trim(),
      telefone: "(21) 99999-8888",
      cidade: "Rio de Janeiro, RJ",
      membroDesde: "Dezembro de 2026",
    });
  };

  return (
    <KeyboardAvoidingView
      style={estilos.raiz}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <CabecalhoAutenticacao aoVoltar={aoIrParaLogin} />

      <ScrollView
        style={estilos.corpo}
        contentContainerStyle={estilos.conteudoCorpo}
        showsVerticalScrollIndicator={false}
      >
        <View style={estilos.blocoTitulo}>
          <Ionicons
            name="person-add-outline"
            size={44}
            color={CORES.azulMarinho}
          />
          <Text style={estilos.tituloTela}>Criar uma conta</Text>
          <Text style={estilos.subtituloTela}>
            Cadastre-se para salvar seus pratos e restaurantes favoritos
          </Text>
        </View>

        <View style={estilos.cartaoFormulario}>
          <Text style={estilos.rotulo}>Nome completo</Text>
          <TextInput
            style={estilos.campoTexto}
            placeholder="Digite seu nome"
            placeholderTextColor="#B0B0B0"
            value={nome}
            onChangeText={setNome}
          />

          <Text style={estilos.rotulo}>Email</Text>
          <TextInput
            style={estilos.campoTexto}
            placeholder="seuemail@exemplo.com"
            placeholderTextColor="#B0B0B0"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={estilos.rotulo}>Senha</Text>
          <View style={estilos.envoltorioSenha}>
            <TextInput
              style={estilos.campoSenha}
              placeholder="Crie uma senha"
              placeholderTextColor="#B0B0B0"
              secureTextEntry={!mostrarSenha}
              value={senha}
              onChangeText={setSenha}
            />
            <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
              <Ionicons
                name={mostrarSenha ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={CORES.textoSuave}
              />
            </TouchableOpacity>
          </View>

          <Text style={estilos.rotulo}>Confirmar senha</Text>
          <TextInput
            style={estilos.campoTexto}
            placeholder="Repita sua senha"
            placeholderTextColor="#B0B0B0"
            secureTextEntry={!mostrarSenha}
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
          />

          <TouchableOpacity
            style={estilos.botaoPrimario}
            onPress={lidarCadastro}
          >
            <Text style={estilos.textoBotaoPrimario}>Cadastrar</Text>
          </TouchableOpacity>
        </View>

        <View style={estilos.linhaRodape}>
          <Text style={estilos.textoRodapeSuave}>Já possui uma conta? </Text>
          <TouchableOpacity onPress={aoIrParaLogin}>
            <Text style={estilos.textoLink}>Entrar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: CORES.primaria,
  },
  corpo: {
    flex: 1,
    backgroundColor: CORES.fundo,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  conteudoCorpo: {
    paddingHorizontal: 28,
    paddingBottom: 40,
    alignItems: "center",
  },
  blocoTitulo: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 18,
  },
  tituloTela: {
    fontSize: 20,
    fontWeight: "800",
    color: CORES.azulMarinho,
    marginTop: 6,
  },
  subtituloTela: {
    fontSize: 12,
    color: CORES.textoSuave,
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 16,
  },
  cartaoFormulario: {
    width: "100%",
    backgroundColor: CORES.superficie,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E2E2",
  },
  rotulo: {
    fontSize: 13,
    fontWeight: "600",
    color: CORES.textoEscuro,
    marginBottom: 6,
  },
  campoTexto: {
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 14,
    fontSize: 13,
    color: CORES.textoEscuro,
  },
  envoltorioSenha: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 14,
  },
  campoSenha: {
    flex: 1,
    fontSize: 13,
    color: CORES.textoEscuro,
  },
  botaoPrimario: {
    backgroundColor: CORES.botaoEscuro,
    borderRadius: 8,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  textoBotaoPrimario: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  linhaRodape: {
    flexDirection: "row",
    marginTop: 20,
    alignItems: "center",
  },
  textoRodapeSuave: {
    fontSize: 13,
    color: CORES.textoSuave,
  },
  textoLink: {
    color: CORES.linkAzul,
    fontSize: 13,
    fontWeight: "600",
  },
});
