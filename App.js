import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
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
import { CORES } from './src/tema/cores';

export default function App() {
  const [abaAtiva, setAbaAtiva] = useState('inicio');
  // telaModal pode ser: null | 'login' | 'cadastro' | 'esqueciSenha' | 'perfil' | 'detalhes'
  const [telaModal, setTelaModal] = useState(null);
  const [itemSelecionado, setItemSelecionado] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [reservas, setReservas] = useState([]);

  const abrirDetalhes = (item) => {
    setItemSelecionado(item);
    setTelaModal('detalhes');
  };

  if (telaModal === 'detalhes' && itemSelecionado) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <TelaDetalhes
          item={itemSelecionado}
          usuario={usuario}
          aoVoltar={() => setTelaModal(null)}
          aoConfirmarReserva={(novaReserva) => {
            setReservas((anteriores) => [novaReserva, ...anteriores]);
          }}
        />
      </SafeAreaProvider>
    );
  }

  if (telaModal === 'login') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor={CORES.primaria} />
        <TelaLogin
          aoFechar={() => setTelaModal(null)}
          aoIrParaCadastro={() => setTelaModal('cadastro')}
          aoIrParaEsqueciSenha={() => setTelaModal('esqueciSenha')}
          aoEntrarSucesso={(dadosUsuario) => {
            setUsuario(dadosUsuario);
            setTelaModal(null);
          }}
        />
      </SafeAreaProvider>
    );
  }

  if (telaModal === 'cadastro') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor={CORES.primaria} />
        <TelaCadastro
          aoIrParaLogin={() => setTelaModal('login')}
          aoCadastrarSucesso={(dadosUsuario) => {
            setUsuario(dadosUsuario);
            setTelaModal(null);
          }}
        />
      </SafeAreaProvider>
    );
  }

  if (telaModal === 'esqueciSenha') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor={CORES.primaria} />
        <TelaEsqueciSenha
          aoIrParaLogin={() => setTelaModal('login')}
        />
      </SafeAreaProvider>
    );
  }

  if (telaModal === 'perfil' && usuario) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor={CORES.primaria} />
        <TelaPerfil
          usuario={usuario}
          reservas={reservas}
          aoFechar={() => setTelaModal(null)}
          aoAtualizarUsuario={(usuarioAtualizado) => setUsuario(usuarioAtualizado)}
          aoSair={() => {
            setUsuario(null);
            setTelaModal(null);
          }}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={estilos.raiz}>
        <StatusBar barStyle="dark-content" backgroundColor={CORES.primaria} />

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

        {abaAtiva === 'inicio' && <TelaInicio aoSelecionarItem={abrirDetalhes} />}
        {abaAtiva === 'pratos' && <TelaPratos aoSelecionarItem={abrirDetalhes} />}
        {abaAtiva === 'restaurantes' && <TelaRestaurantes aoSelecionarItem={abrirDetalhes} />}

        <BarraAbasFlutuante abaAtiva={abaAtiva} aoSelecionarAba={setAbaAtiva} />
      </View>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
});
