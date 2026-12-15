import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import BarraBusca from '../componentes/BarraBusca';
import { CATEGORIAS, LISTA_RESTAURANTES } from '../dados/dadosSimulados';
import { CORES } from '../tema/cores';
import api from '../servicos/api';

export default function TelaRestaurantes({
  usuario,
  aoSelecionarItem,
  aoSolicitarLogin,
}) {
  const [busca, setBusca] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState(null);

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

  // Verificar se o restaurante está favoritado
  const estaFavoritado = (item) => {
    return favoritos.some(
      (favorito) =>
        favorito.item_id === String(item.id) &&
        favorito.tipo === 'restaurante'
    );
  };

  // Adicionar ou remover favorito
  const alternarFavorito = async (item) => {
    if (!usuario?.email) {
      Alert.alert(
        'Entre na sua conta',
        'Faça login para salvar seus restaurantes favoritos.',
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

    const itemId = String(item.id);
    const tipo = 'restaurante';
    const chave = `${tipo}:${itemId}`;

    if (itemAtualizando) return;

    const jaFavoritado = estaFavoritado(item);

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
        // Salvar favorito no banco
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

  // Filtrar restaurantes
  const restaurantesFiltrados = LISTA_RESTAURANTES.filter(
    (restaurante) => {
      const correspondeBusca = restaurante.nome
        .toLowerCase()
        .includes(busca.toLowerCase());

      const correspondeCategoria = categoriaSelecionada
        ? restaurante.categoria === categoriaSelecionada
        : true;

      return correspondeBusca && correspondeCategoria;
    }
  );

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

      <View style={estilos.divisor} />

      {/* Categorias */}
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
              style={[
                estilos.etiqueta,
                ativa && estilos.etiquetaAtiva,
              ]}
              onPress={() =>
                setCategoriaSelecionada(
                  ativa ? null : categoria
                )
              }
            >
              <Text
                style={[
                  estilos.textoEtiqueta,
                  ativa && estilos.textoEtiquetaAtiva,
                ]}
              >
                {categoria}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Carregamento dos favoritos */}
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

      {/* Lista de restaurantes */}
      <View style={estilos.envoltorioCartoes}>
        {restaurantesFiltrados.map((item) => {
          const favoritado = estaFavoritado(item);

          const chave = `restaurante:${item.id}`;

          const atualizando = itemAtualizando === chave;

          return (
            <View
              key={item.id}
              style={estilos.sombraCartao}
            >
              <ImageBackground
                source={{ uri: item.imagem }}
                style={estilos.imagemCartao}
                imageStyle={{ borderRadius: 16 }}
              >
                <LinearGradient
                  colors={[
                    'rgba(0,0,0,0.5)',
                    'transparent',
                    'rgba(0,0,0,0.6)',
                  ]}
                  style={estilos.sobreposicao}
                >
                  {/* Informações do restaurante */}
                  <TouchableOpacity
                    activeOpacity={0.9}
                    style={estilos.areaInformacoes}
                    onPress={() =>
                      aoSelecionarItem &&
                      aoSelecionarItem(item)
                    }
                  >
                    <Text style={estilos.nomeRestaurante}>
                      {item.nome}
                    </Text>

                    <View style={estilos.linhaAvaliacao}>
                      <Text style={estilos.textoAvaliacao}>
                        {item.avaliacao}
                      </Text>

                      <Ionicons
                        name="star"
                        size={14}
                        color={CORES.estrela}
                      />
                    </View>
                  </TouchableOpacity>

                  {/* Coração de favorito */}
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
                        name={
                          favoritado
                            ? 'heart'
                            : 'heart-outline'
                        }
                        size={23}
                        color={
                          favoritado ? '#E91E63' : '#FFFFFF'
                        }
                      />
                    )}
                  </TouchableOpacity>
                </LinearGradient>
              </ImageBackground>
            </View>
          );
        })}

        {restaurantesFiltrados.length === 0 && (
          <Text style={estilos.textoVazio}>
            Nenhum restaurante encontrado.
          </Text>
        )}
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

  areaInformacoes: {
    flex: 1,
    justifyContent: 'space-between',
    paddingRight: 40,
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

  botaoFavorito: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  carregando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },

  textoCarregando: {
    fontSize: 12,
    color: CORES.textoSuave,
  },

  textoVazio: {
    textAlign: 'center',
    color: CORES.textoSuave,
    fontSize: 13,
    paddingVertical: 25,
  },
});