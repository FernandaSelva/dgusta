import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BarraBusca from '../componentes/BarraBusca';
import { LISTA_PRATOS } from '../dados/dadosSimulados';
import { CORES } from '../tema/cores';

export default function TelaPratos({ aoSelecionarItem }) {
  const [busca, setBusca] = useState('');

  const pratosFiltrados = LISTA_PRATOS.filter(
    (prato) =>
      prato.nome.toLowerCase().includes(busca.toLowerCase()) ||
      prato.restaurante.toLowerCase().includes(busca.toLowerCase())
  );

  const renderizarPrato = ({ item }) => (
    <TouchableOpacity
      style={estilos.cartao}
      activeOpacity={0.9}
      onPress={() => aoSelecionarItem && aoSelecionarItem(item)}
    >
      <Image source={{ uri: item.imagem }} style={estilos.imagemPrato} />

      <View style={estilos.caixaInfo}>
        <Text style={estilos.nomePrato} numberOfLines={2}>
          {item.nome}
        </Text>
        <Text style={estilos.nomeRestaurante}>{item.restaurante}</Text>
      </View>

      <View style={estilos.rodapeMetrica}>
        <View style={estilos.linhaMetrica}>
          <Text style={estilos.textoMetrica}>{item.avaliacao}</Text>
          <Ionicons name="star-outline" size={13} color={CORES.estrela} />
        </View>

        <View style={estilos.linhaMetrica}>
          <Ionicons name="location-outline" size={13} color={CORES.textoEscuro} />
          <Text style={estilos.textoMetrica}>{item.distancia}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={estilos.container}>
      <BarraBusca
        textoDica="Busque pelo seu prato..."
        valor={busca}
        aoAlterarTexto={setBusca}
      />

      <FlatList
        data={pratosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderizarPrato}
        numColumns={2}
        columnWrapperStyle={estilos.linha}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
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
  linha: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cartao: {
    width: '48%',
    backgroundColor: CORES.superficie,
    borderRadius: 18,
    padding: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    justifyContent: 'space-between',
  },
  imagemPrato: {
    width: '100%',
    height: 135,
    borderRadius: 14,
  },
  caixaInfo: {
    alignItems: 'center',
    marginVertical: 8,
  },
  nomePrato: {
    fontSize: 13,
    fontWeight: '700',
    color: CORES.textoEscuro,
    textAlign: 'center',
  },
  nomeRestaurante: {
    fontSize: 11,
    color: CORES.textoSuave,
    marginTop: 2,
  },
  rodapeMetrica: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
    marginTop: 4,
  },
  linhaMetrica: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  textoMetrica: {
    fontSize: 11,
    fontWeight: '600',
    color: CORES.textoEscuro,
  },
});
