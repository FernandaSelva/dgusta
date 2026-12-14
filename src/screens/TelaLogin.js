import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CabecalhoAutenticacao from '../componentes/CabecalhoAutenticacao';
import { CORES } from '../tema/cores';

export default function TelaLogin({
  aoEntrarSucesso,
  aoFechar,
  aoIrParaCadastro,
  aoIrParaEsqueciSenha,
}) {
  const [emailOuUsuario, setEmailOuUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const lidarLogin = () => {
    const entradaLimpa = emailOuUsuario.trim();
    const ehEmail = entradaLimpa.includes('@');
    const nomeExibicao = ehEmail
      ? entradaLimpa.split('@')[0]
      : entradaLimpa || 'Usuário Logado';

    aoEntrarSucesso({
      nome: nomeExibicao,
      email: ehEmail ? entradaLimpa : 'usuario@dgusta.com.br',
      telefone: '(21) 99999-8888',
      cidade: 'Rio de Janeiro, RJ',
      membroDesde: 'Dezembro de 2026',
    });
  };

  return (
    <KeyboardAvoidingView
      style={estilos.raiz}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <CabecalhoAutenticacao aoVoltar={aoFechar} />

      <ScrollView
        style={estilos.corpo}
        contentContainerStyle={estilos.conteudoCorpo}
        showsVerticalScrollIndicator={false}
      >
        <Ionicons
          name="person-circle-outline"
          size={84}
          color={CORES.textoEscuro}
          style={estilos.iconeAvatar}
        />

        <View style={estilos.cartaoFormulario}>
          <Text style={estilos.rotulo}>Email/Nome de Usuário</Text>
          <TextInput
            style={estilos.campoTexto}
            placeholder="Email/Nome de Usuário"
            placeholderTextColor="#B0B0B0"
            value={emailOuUsuario}
            onChangeText={setEmailOuUsuario}
            autoCapitalize="none"
          />

          <Text style={estilos.rotulo}>Senha</Text>
          <View style={estilos.envoltorioSenha}>
            <TextInput
              style={estilos.campoSenha}
              placeholder="Digite sua senha"
              placeholderTextColor="#B0B0B0"
              secureTextEntry={!mostrarSenha}
              value={senha}
              onChangeText={setSenha}
            />
            <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
              <Ionicons
                name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={CORES.textoSuave}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={estilos.botaoEntrar} onPress={lidarLogin}>
            <Text style={estilos.textoBotaoEntrar}>Entrar</Text>
          </TouchableOpacity>
        </View>

        <View style={estilos.linksRodape}>
          <TouchableOpacity onPress={aoIrParaCadastro}>
            <Text style={estilos.textoLink}>Criar uma conta</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={aoIrParaEsqueciSenha}>
            <Text style={estilos.textoLink}>Esqueci a senha</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  raiz: { marginBottom: 4,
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
    alignItems: 'center',
  },
  iconeAvatar: {
    marginTop: 22,
    marginBottom: 22,
  },
  cartaoFormulario: {
    width: '100%',
    backgroundColor: CORES.superficie,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E2E2',
  },
  rotulo: {
    fontSize: 13,
    fontWeight: '600',
    color: CORES.textoEscuro,
    marginBottom: 6,
  },
  campoTexto: {
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 16,
    fontSize: 13,
    color: CORES.textoEscuro,
  },
  envoltorioSenha: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 16,
  },
  campoSenha: {
    flex: 1,
    fontSize: 13,
    color: CORES.textoEscuro,
  },
  botaoEntrar: {
    backgroundColor: CORES.botaoEscuro,
    borderRadius: 8,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  textoBotaoEntrar: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  linksRodape: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 22,
    paddingHorizontal: 4,
  },
  textoLink: {
    color: CORES.linkAzul,
    fontSize: 13,
    fontWeight: '500',
  },
});
