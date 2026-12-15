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
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import CabecalhoAutenticacao from '../componentes/CabecalhoAutenticacao';
import { CORES } from '../tema/cores';

import api, { definirToken } from '../servicos/api';

export default function TelaLogin({
  aoEntrarSucesso,
  aoFechar,
  aoIrParaCadastro,
  aoIrParaEsqueciSenha,
}) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);

  // Realiza o login pelo backend
  const lidarLogin = async () => {
    const emailLimpo = email.trim().toLowerCase();

    if (!emailLimpo || !senha) {
      Alert.alert('Atenção', 'Preencha o e-mail e a senha.');
      return;
    }

    if (!emailLimpo.includes('@')) {
      Alert.alert('E-mail inválido', 'Digite um endereço de e-mail válido.');
      return;
    }

    setCarregando(true);

    try {
      // Envia os dados para o backend
      const resposta = await api.post('/auth/login', {
        email: emailLimpo,
        senha: senha,
      });

      const dados = resposta.data;

      // Recebe o token JWT
      const token = dados.token || dados.dados?.token;

      if (!token) {
        throw new Error('O servidor não retornou o token de acesso.');
      }

      // Guarda o token para as próximas requisições
      definirToken(token);

      // Recupera os dados do usuário
      const usuarioApi = dados.usuario || dados.user || {};

      const nomeUsuario =
        usuarioApi.nome ||
        usuarioApi.nome_usuario ||
        emailLimpo.split('@')[0];

      // Envia os dados para o App.js
      const dadosUsuario = {
        id: usuarioApi.id_usuario || usuarioApi.id || null,
        nome: nomeUsuario,
        email: usuarioApi.email || emailLimpo,
        telefone: usuarioApi.telefone || '',
        cidade: usuarioApi.cidade || '',
        membroDesde:
          usuarioApi.membroDesde ||
          usuarioApi.membro_desde ||
          '',
      };

      setCarregando(false);

      aoEntrarSucesso(dadosUsuario);

      Alert.alert('Bem-vindo!', 'Login realizado com sucesso!');

    } catch (erro) {
      console.log('Erro no login:', erro.message);

      const mensagem =
        erro.response?.data?.mensagem ||
        erro.response?.data?.erro ||
        erro.message ||
        'Não foi possível realizar o login.';

      setCarregando(false);

      Alert.alert('Erro ao entrar', mensagem);
    }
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
          <Text style={estilos.rotulo}>E-mail</Text>

          <TextInput
            style={estilos.campoTexto}
            placeholder="seuemail@exemplo.com"
            placeholderTextColor="#B0B0B0"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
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
              autoCapitalize="none"
            />

            <TouchableOpacity
              onPress={() => setMostrarSenha(!mostrarSenha)}
            >
              <Ionicons
                name={
                  mostrarSenha
                    ? 'eye-off-outline'
                    : 'eye-outline'
                }
                size={20}
                color={CORES.textoSuave}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={estilos.botaoEntrar}
            onPress={lidarLogin}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={estilos.textoBotaoEntrar}>
                Entrar
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={estilos.linksRodape}>
          <TouchableOpacity onPress={aoIrParaCadastro}>
            <Text style={estilos.textoLink}>
              Criar uma conta
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={aoIrParaEsqueciSenha}>
            <Text style={estilos.textoLink}>
              Esqueci a senha
            </Text>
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