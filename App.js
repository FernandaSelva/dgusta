import React, { useState } from 'react';

import {
  View,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Text,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Cabecalho from './src/componentes/Cabecalho';
import BarraAbasFlutuante from './src/componentes/BarraAbasFlutuante';

import TelaInicio from './src/screens/TelaInicio';
import TelaLogin from './src/screens/TelaLogin';
import TelaCadastro from './src/screens/TelaCadastro';
import TelaEsqueciSenha from './src/screens/TelaEsqueciSenha';
import TelaPerfil from './src/screens/TelaPerfil';
import TelaDetalhes from './src/screens/TelaDetalhes';
import TelaPratos from './src/screens/TelaPratos';
import TelaRestaurantes from './src/screens/TelaRestaurantes';
import TelaIA from './src/screens/TelaIA';

import { CORES } from './src/tema/cores';
import { definirToken } from './src/servicos/api';

export default function App() {
  const [abaAtiva, setAbaAtiva] = useState('inicio');
  const [telaModal, setTelaModal] = useState(null);
  const [itemSelecionado, setItemSelecionado] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [reservas, setReservas] = useState([]);

  // Abrir detalhes de restaurante ou prato
  const abrirDetalhes = (item) => {
    setItemSelecionado(item);
    setTelaModal('detalhes');
  };

  // Abrir a inteligência artificial
  const abrirIA = () => {
    if (usuario) {
      setTelaModal('ia');
    } else {
      setTelaModal('login');
    }
  };

  // Encerrar sessão e limpar informações locais
  const sairDaConta = () => {
    definirToken(null);

    setUsuario(null);
    setReservas([]);
    setItemSelecionado(null);
    setTelaModal(null);
    setAbaAtiva('inicio');
  };

  // Tela de detalhes
  if (telaModal === 'detalhes' && itemSelecionado) {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor="#000000"
        />

        <TelaDetalhes
          item={itemSelecionado}
          usuario={usuario}
          aoVoltar={() => setTelaModal(null)}
          aoConfirmarReserva={(novaReserva) => {
            setReservas((anteriores) => [
              novaReserva,
              ...anteriores,
            ]);
          }}
        />
      </SafeAreaProvider>
    );
  }

  // Tela da inteligência artificial
  if (telaModal === 'ia' && usuario) {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={CORES.primaria}
        />

        <TelaIA
          usuario={usuario}
          aoVoltar={() => setTelaModal(null)}
        />
      </SafeAreaProvider>
    );
  }

  // Tela de login
  if (telaModal === 'login') {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={CORES.primaria}
        />

        <TelaLogin
          aoFechar={() => setTelaModal(null)}
          aoIrParaCadastro={() => setTelaModal('cadastro')}
          aoIrParaEsqueciSenha={() =>
            setTelaModal('esqueciSenha')
          }
          aoEntrarSucesso={(dadosUsuario) => {
            setReservas([]);
            setUsuario(dadosUsuario);
            setTelaModal(null);
          }}
        />
      </SafeAreaProvider>
    );
  }

  // Tela de cadastro
  if (telaModal === 'cadastro') {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={CORES.primaria}
        />

        <TelaCadastro
          aoIrParaLogin={() => setTelaModal('login')}
          aoCadastrarSucesso={(dadosUsuario) => {
            setReservas([]);
            setUsuario(dadosUsuario);
            setTelaModal(null);
          }}
        />
      </SafeAreaProvider>
    );
  }

  // Recuperação de senha
  if (telaModal === 'esqueciSenha') {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={CORES.primaria}
        />

        <TelaEsqueciSenha
          aoIrParaLogin={() => setTelaModal('login')}
        />
      </SafeAreaProvider>
    );
  }

  // Perfil do cliente
  if (telaModal === 'perfil' && usuario) {
    return (
      <SafeAreaProvider>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={CORES.primaria}
        />

        <TelaPerfil
          usuario={usuario}
          reservas={reservas}
          aoFechar={() => setTelaModal(null)}
          aoAtualizarUsuario={(usuarioAtualizado) => {
            setUsuario(usuarioAtualizado);
          }}
          aoSair={sairDaConta}
        />
      </SafeAreaProvider>
    );
  }

  // Página principal
  return (
    <SafeAreaProvider>
      <View style={estilos.raiz}>

        <StatusBar
          barStyle="dark-content"
          backgroundColor={CORES.primaria}
        />

        <Cabecalho
          estaLogado={Boolean(usuario)}
          nomeUsuario={usuario?.nome}
          aoClicarPerfil={() => {
            if (usuario) {
              setTelaModal('perfil');
            } else {
              setTelaModal('login');
            }
          }}
        />

        {/* Tela inicial */}
        {abaAtiva === 'inicio' && (
          <TelaInicio
            usuario={usuario}
            aoSelecionarItem={abrirDetalhes}
            aoSolicitarLogin={() => setTelaModal('login')}
          />
        )}

        {/* Tela de pratos */}
        {abaAtiva === 'pratos' && (
          <TelaPratos
            usuario={usuario}
            aoSelecionarItem={abrirDetalhes}
            aoSolicitarLogin={() => setTelaModal('login')}
          />
        )}

        {/* Tela de restaurantes */}
        {abaAtiva === 'restaurantes' && (
          <TelaRestaurantes
            usuario={usuario}
            aoSelecionarItem={abrirDetalhes}
            aoSolicitarLogin={() => setTelaModal('login')}
          />
        )}

        {/* Botão flutuante da IA */}
        <TouchableOpacity
          style={estilos.botaoIA}
          onPress={abrirIA}
          activeOpacity={0.85}
        >
          <Ionicons
            name="sparkles"
            size={20}
            color="#FFFFFF"
          />

          <Text style={estilos.textoBotaoIA}>
            D'gusta IA
          </Text>
        </TouchableOpacity>

        {/* Navegação inferior */}
        <BarraAbasFlutuante
          abaAtiva={abaAtiva}
          aoSelecionarAba={setAbaAtiva}
        />

      </View>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  botaoIA: {
    position: 'absolute',
    right: 18,
    bottom: 95,
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 25,
    backgroundColor: CORES.azulMarinho,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    elevation: 6,
    zIndex: 10,
  },

  textoBotaoIA: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});