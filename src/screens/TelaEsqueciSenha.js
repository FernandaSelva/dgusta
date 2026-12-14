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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CabecalhoAutenticacao from '../componentes/CabecalhoAutenticacao';
import { CORES } from '../tema/cores';

export default function TelaEsqueciSenha({ aoIrParaLogin }) {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);

  const lidarEnvioRecuperacao = () => {
    if (!email.trim()) {
      Alert.alert('Atenção', 'Informe seu e-mail cadastrado para recuperar a senha.');
      return;
    }
    setEnviado(true);
  };

  return (
    <KeyboardAvoidingView
      style={estilos.raiz}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <CabecalhoAutenticacao aoVoltar={aoIrParaLogin} />

      <ScrollView
        style={estilos.corpo}
        contentContainerStyle={estilos.conteudoCorpo}
        showsVerticalScrollIndicator={false}
      >
        <View style={estilos.blocoTitulo}>
          <Ionicons
            name={enviado ? 'mail-open-outline' : 'lock-open-outline'}
            size={48}
            color={CORES.azulMarinho}
          />
          <Text style={estilos.tituloTela}>
            {enviado ? 'E-mail enviado!' : 'Esqueci a senha'}
          </Text>
          <Text style={estilos.subtituloTela}>
            {enviado
              ? `Enviamos um link de redefinição de senha para ${email}. Verifique sua caixa de entrada ou spam.`
              : 'Informe o e-mail associado à sua conta para receber as instruções de recuperação.'}
          </Text>
        </View>

        <View style={estilos.cartaoFormulario}>
          {!enviado ? (
            <>
              <Text style={estilos.rotulo}>E-mail cadastrado</Text>
              <TextInput
                style={estilos.campoTexto}
                placeholder="seuemail@exemplo.com"
                placeholderTextColor="#B0B0B0"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={estilos.botaoPrimario}
                onPress={lidarEnvioRecuperacao}
              >
                <Text style={estilos.textoBotaoPrimario}>
                  Enviar link de recuperação
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={estilos.seloSucesso}>
                <Ionicons name="checkmark-circle" size={22} color={CORES.sucesso} />
                <Text style={estilos.textoSucesso}>
                  Solicitação concluída com sucesso
                </Text>
              </View>

              <TouchableOpacity style={estilos.botaoPrimario} onPress={aoIrParaLogin}>
                <Text style={estilos.textoBotaoPrimario}>Voltar para o Login</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={estilos.botaoReenviar}
                onPress={() => setEnviado(false)}
              >
                <Text style={estilos.textoLink}>Tentar outro e-mail</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {!enviado && (
          <TouchableOpacity style={estilos.envoltorioVoltar} onPress={aoIrParaLogin}>
            <Text style={estilos.textoLink}>Voltar para o Login</Text>
          </TouchableOpacity>
        )}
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
  blocoTitulo: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 22,
  },
  tituloTela: {
    fontSize: 20,
    fontWeight: '800',
    color: CORES.azulMarinho,
    marginTop: 8,
  },
  subtituloTela: {
    fontSize: 12.5,
    color: CORES.textoSuave,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 10,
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
  botaoPrimario: {
    backgroundColor: CORES.botaoEscuro,
    borderRadius: 8,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  textoBotaoPrimario: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  seloSucesso: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  textoSucesso: {
    color: CORES.sucesso,
    fontSize: 13,
    fontWeight: '600',
  },
  botaoReenviar: {
    marginTop: 14,
    alignItems: 'center',
  },
  envoltorioVoltar: {
    marginTop: 22,
  },
  textoLink: {
    color: CORES.linkAzul,
    fontSize: 13,
    fontWeight: '600',
  },
});
