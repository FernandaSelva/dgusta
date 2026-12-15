import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import BarraBusca from '../componentes/BarraBusca';
import { LISTA_PRATOS } from '../dados/dadosSimulados';
import { CORES } from '../tema/cores';
import api from '../servicos/api';

export default function TelaPratos({
  usuario,
  aoSelecionarItem,
  aoSolicitarLogin,
}) {
  const [busca, setBusca] = useState('');
  const [favoritos, setFavoritos] = useState([]);
  const [carregandoFavoritos, setCarregandoFavoritos] = useState(false);
  const [itemAtualizando, setItemAtualizando] = useState(null);

  // Buscar favoritos do cliente no Supabase
  useEffect(() => {
    let ativo = true;

    const carregarFavoritos = async () => {
      if (!usuario?.email) {
        setFavoritos([]);
        return;
      }

      setCarregandoFavoritos(true);

      try {
        const resposta = await api.get('/favoritos');

        if (ativo) {
          setFavoritos(
            Array.isArray(resposta.data) ? resposta.data : []
          );
        }
      } catch (erro) {
        console.log(
          'Erro ao carregar favoritos:',
          erro.response?.data || erro.message
        );

        if (ativo) {
          setFavoritos([]);
        }
      } finally {
        if (ativo) {
          setCarregandoFavoritos(false);
        }
      }
    };

    carregarFavoritos();

    return () => {
      ativo = false;
    };
  }, [usuario?.email]);

  // Verificar se o prato está favoritado
  const estaFavoritado = (prato) => {
    return favoritos.some(
      (favorito) =>
        favorito.item_id === String(prato.id) &&
        favorito.tipo === 'prato'
    );
  };

  // Adicionar ou remover favorito
  const alternarFavorito = async (prato) => {
    if (!usuario?.email) {
      Alert.alert(
        'Entre na sua conta',
        'Faça login para salvar seus pratos favoritos.',
        [
          {
            text: 'Agora não',
            style: 'cancel',
          },
          {
            text: 'Entrar',
            onPress: () => aoSolicitarLogin?.(),
          },
        ]
      );

      return;
    }

    const itemId = String(prato.id);
    const tipo = 'prato';

    const chave = `${tipo}:${itemId}`;

    if (itemAtualizando) return;

    const jaFavoritado = estaFavoritado(prato);

    setItemAtualizando(chave);

    try {
      if (jaFavoritado) {
        // Remover favorito do banco
        await api.delete(
          `/favoritos/${encodeURIComponent(tipo)}/${encodeURIComponent(itemId)}`
        );

        setFavoritos((anteriores) =>
          anteriores.filter(
            (favorito) =>
              !(
                favorito.item_id === itemId &&
                favorito.tipo === tipo
              )
          )
        );

      } else {
        // Adicionar favorito ao banco
        await api.post('/favoritos', {
          item_id: itemId,
          tipo,
        });

        setFavoritos((anteriores) => [
          ...anteriores,
          {
            item_id: itemId,
            tipo,
          },
        ]);
      }

    } catch (erro) {
      console.log(
        'Erro ao atualizar favorito:',
        erro.response?.data || erro.message
      );

      Alert.alert(
        'Ops!',
        erro.response?.data?.mensagem ||
          'Não foi possível atualizar seus favoritos.'
      );

    } finally {
      setItemAtualizando(null);
    }
  };

  // Filtrar pratos pela busca
  const pratosFiltrados = LISTA_PRATOS.filter(
    (prato) =>
      prato.nome.toLowerCase().includes(busca.toLowerCase()) ||
      prato.restaurante.toLowerCase().includes(busca.toLowerCase())
  );

  // Renderizar cada prato
  const renderizarPrato = ({ item }) => {
    const favoritado = estaFavoritado(item);

    const chave = `prato:${item.id}`;

    const atualizando = itemAtualizando === chave;

    return (
      <View style={estilos.cartao}>

        {/* Imagem e botão de favorito */}
        <View style={estilos.envoltorioImagem}>
          <Image
            source={{ uri: item.imagem }}
            style={estilos.imagemPrato}
          />

          <TouchableOpacity
            style={estilos.botaoFavorito}
            onPress={() => alternarFavorito(item)}
            disabled={Boolean(itemAtualizando)}
            activeOpacity={0.8}
          >
            {atualizando ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Ionicons
                name={favoritado ? 'heart' : 'heart-outline'}
                size={22}
                color={favoritado ? '#E91E63' : '#FFFFFF'}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Informações do prato */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() =>
            aoSelecionarItem && aoSelecionarItem(item)
          }
        >
          <View style={estilos.caixaInfo}>
            <Text
              style={estilos.nomePrato}
              numberOfLines={2}
            >
              {item.nome}
            </Text>

            <Text
              style={estilos.nomeRestaurante}
              numberOfLines={1}
            >
              {item.restaurante}
            </Text>
          </View>

          {/* Avaliação e distância */}
          <View style={estilos.rodapeMetrica}>
            <View style={estilos.linhaMetrica}>
              <Text style={estilos.textoMetrica}>
                {item.avaliacao}
              </Text>

              <Ionicons
                name="star-outline"
                size={13}
                color={CORES.estrela}
              />
            </View>

            <View style={estilos.linhaMetrica}>
              <Ionicons
                name="location-outline"
                size={13}
                color={CORES.textoEscuro}
              />

              <Text style={estilos.textoMetrica}>
                {item.distancia}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

      </View>
    );
  };

  return (
    <View style={estilos.container}>
      <BarraBusca
        textoDica="Busque pelo seu prato..."
        valor={busca}
        aoAlterarTexto={setBusca}
      />

      {carregandoFavoritos && (
        <View style={estilos.carregando}>
          <ActivityIndicator
            size="small"
            color={CORES.azulMarinho}
          />

          <Text style={estilos.textoCarregando}>
            Carregando favoritos...
          </Text>
        </View>
      )}

      <FlatList
        data={pratosFiltrados}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderizarPrato}
        numColumns={2}
        columnWrapperStyle={estilos.linha}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 110,
        }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={estilos.textoVazio}>
            Nenhum prato encontrado.
          </Text>
        }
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

  envoltorioImagem: {
    position: 'relative',
  },

  imagemPrato: {
    width: '100%',
    height: 135,
    borderRadius: 14,
  },

  botaoFavorito: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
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

  carregando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
  },

  textoCarregando: {
    fontSize: 12,
    color: CORES.textoSuave,
  },

  textoVazio: {
    textAlign: 'center',
    color: CORES.textoSuave,
    fontSize: 13,
    paddingVertical: 30,
  },
});
