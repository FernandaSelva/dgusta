import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import BarraBusca from '../componentes/BarraBusca';
import { CATEGORIAS, LISTA_RESTAURANTES } from '../dados/dadosSimulados';
import { CORES } from '../tema/cores';

export default function TelaRestaurantes({ aoSelecionarItem }) {
  const [busca, setBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(null);

  const restaurantesFiltrados = LISTA_RESTAURANTES.filter((restaurante) => {
    const correspondeBusca = restaurante.nome
      .toLowerCase()
      .includes(busca.toLowerCase());
    const correspondeCategoria = categoriaSelecionada
      ? restaurante.categoria === categoriaSelecionada
      : true;
    return correspondeBusca && correspondeCategoria;
  });

  return (
    <ScrollView
      style={estilos.container}
      contentContainerStyle={{ paddingBottom: 110 }}
      showsVerticalScrollIndicator={false}
    >
      <BarraBusca
        textoDica="Busque por restaurante..."
        valor={busca}
        aoAlterarTexto={setBusca}
      />

      {/* <TouchableOpacity style={estilos.cabecalhoFiltro}>
        <Text style={estilos.textoCabecalhoFiltro}>Filtrar resultados por...</Text>
        <Ionicons name="caret-forward" size={14} color={CORES.textoEscuro} />
      </TouchableOpacity> */}

      <View style={estilos.divisor} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={estilos.linhaCategorias}
      >
        {CATEGORIAS.map((categoria) => {
          const ativa = categoriaSelecionada === categoria;
          return (
            <TouchableOpacity
              key={categoria}
              style={[estilos.etiqueta, ativa && estilos.etiquetaAtiva]}
              onPress={() => setCategoriaSelecionada(ativa ? null : categoria)}
            >
              <Text style={[estilos.textoEtiqueta, ativa && estilos.textoEtiquetaAtiva]}>
                {categoria}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={estilos.envoltorioCartoes}>
        {restaurantesFiltrados.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.9}
            style={estilos.sombraCartao}
            onPress={() => aoSelecionarItem && aoSelecionarItem(item)}
          >
            <ImageBackground
              source={{ uri: item.imagem }}
              style={estilos.imagemCartao}
              imageStyle={{ borderRadius: 16 }}
            >
              <LinearGradient
                colors={['rgba(0,0,0,0.5)', 'transparent', 'rgba(0,0,0,0.6)']}
                style={estilos.sobreposicao}
              >
                <Text style={estilos.nomeRestaurante}>{item.nome}</Text>

                <View style={estilos.linhaAvaliacao}>
                  <Text style={estilos.textoAvaliacao}>{item.avaliacao}</Text>
                  <Ionicons name="star" size={14} color={CORES.estrela} />
                </View>
              </LinearGradient>
            </ImageBackground>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -12,
    paddingTop: 6,
  },
  cabecalhoFiltro: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 10,
  },
  textoCabecalhoFiltro: {
    fontSize: 15,
    color: CORES.textoEscuro,
  },
  divisor: {
    height: 1,
    backgroundColor: '#DCDCDC',
    marginHorizontal: 24,
    marginBottom: 12,
  },
  linhaCategorias: {
    paddingHorizontal: 24,
    gap: 8,
    marginBottom: 16,
  },
  etiqueta: {
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: '#D6D6D6',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  etiquetaAtiva: {
    backgroundColor: CORES.primaria,
    borderColor: CORES.primaria,
  },
  textoEtiqueta: {
    fontSize: 13,
    color: CORES.textoEscuro,
  },
  textoEtiquetaAtiva: {
    fontWeight: '700',
  },
  envoltorioCartoes: {
    paddingHorizontal: 24,
    gap: 16,
  },
  sombraCartao: {
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 5,
  },
  imagemCartao: {
    height: 150,
    width: '100%',
  },
  sobreposicao: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    justifyContent: 'space-between',
  },
  nomeRestaurante: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  linhaAvaliacao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  textoAvaliacao: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
