import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import BarraBusca from "../componentes/BarraBusca";
import { LISTA_RESTAURANTES } from "../dados/dadosSimulados";
import { CORES } from "../tema/cores";
import api from "../servicos/api";

import MapaRestaurante from "../componentes/MapaRestaurante";

export default function TelaInicio({
  usuario,
  aoSelecionarItem,
  aoSolicitarLogin,
}) {
  const [busca, setBusca] = useState("");
  const [favoritos, setFavoritos] = useState([]);
  const [carregandoFavoritos, setCarregandoFavoritos] = useState(false);

  // Buscar favoritos do usuário no Supabase
  useEffect(() => {
    let ativo = true;

    const carregarFavoritos = async () => {
      if (!usuario?.email) {
        setFavoritos([]);
        return;
      }

      setCarregandoFavoritos(true);

      try {
        const resposta = await api.get("/favoritos");

        if (ativo) {
          setFavoritos(
            Array.isArray(resposta.data) ? resposta.data : []
          );
        }
      } catch (erro) {
        console.log(
          "Erro ao carregar favoritos:",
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

  // Verificar se o item já está favoritado
  const estaFavoritado = (item) => {
  return favoritos.some(
    (favorito) =>
      normalizarIdFavorito(favorito.item_id) === String(item.id) &&
      favorito.tipo === 'restaurante'
  );
};

  // Adicionar ou remover favorito
  const alternarFavorito = async (item) => {
    if (!usuario?.email) {
      Alert.alert(
        "Entre na sua conta",
        "Faça login para salvar seus restaurantes favoritos.",
        [
          {
            text: "Agora não",
            style: "cancel",
          },
          {
            text: "Entrar",
            onPress: () => aoSolicitarLogin?.(),
          },
        ]
      );

      return;
    }

    const itemId = String(item.id);
    const tipo = item.tipo || "restaurante";

    const jaFavoritado = estaFavoritado(item);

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
        await api.post("/favoritos", {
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
        "Erro ao atualizar favorito:",
        erro.response?.data || erro.message
      );

      Alert.alert(
        "Ops!",
        erro.response?.data?.mensagem ||
          "Não foi possível atualizar seus favoritos."
      );
    }
  };

  // Filtrar restaurantes pela busca
  // Compatibilidade com favoritos salvos pela versão antiga da tela inicial.
const IDS_ANTIGOS = {
  'fav-1': 'rest-16',
  'fav-2': 'rest-17',
  'fav-3': 'rest-18',
};

// Converter IDs antigos para os IDs atuais do catálogo.
const normalizarIdFavorito = (id) => {
  const idTexto = String(id);

  return IDS_ANTIGOS[idTexto] || idTexto;
};

// Montar a lista usando somente restaurantes realmente favoritados.
const restaurantesFavoritados = favoritos
  .filter((favorito) => favorito.tipo === 'restaurante')
  .map((favorito) => {
    const idRestaurante = normalizarIdFavorito(favorito.item_id);

    return LISTA_RESTAURANTES.find(
      (restaurante) => String(restaurante.id) === idRestaurante
    );
  })
  .filter((item, indice, lista) => {
    return item && lista.findIndex(
      outro => String(outro.id) === String(item.id)
    ) === indice;
  });

const itensFiltrados = restaurantesFavoritados.filter((item) =>
  item.nome.toLowerCase().includes(busca.toLowerCase())
);

  return (
    <ScrollView
      style={estilos.container}
      contentContainerStyle={{ paddingBottom: 110 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Mapa ilustrativo */}
      <View style={estilos.cartaoMapa}>
        <MapaRestaurante latitude={-22.9241} longitude={-43.2325} zoom={14} />
      </View>

      {/* Busca */}
      <BarraBusca
        textoDica="Busque seus favoritos..."
        valor={busca}
        aoAlterarTexto={setBusca}
      />

      {/* Indicador de carregamento */}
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
      <View style={estilos.listaEnvoltorio}>
        {itensFiltrados.map((item) => {
          const favoritado = estaFavoritado(item);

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
                    "rgba(0,0,0,0.55)",
                    "transparent",
                    "rgba(0,0,0,0.65)",
                  ]}
                  style={estilos.sobreposicaoGradiente}
                >
                  {/* Conteúdo clicável do restaurante */}
                  <TouchableOpacity
                    activeOpacity={0.9}
                    style={estilos.areaCartao}
                    onPress={() =>
                      aoSelecionarItem &&
                      aoSelecionarItem(item)
                    }
                  >
                    <View style={estilos.informacoesTitulo}>
                      <Text style={estilos.tituloCartao}>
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
                    </View>

                    <View style={estilos.linhaLocalizacao}>
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color="#FFF"
                      />

                      <View style={{ marginLeft: 4 }}>
                        <Text style={estilos.textoLocalizacao}>
                          {item.localizacao}
                        </Text>

                        <Text style={estilos.textoDistancia}>
                          {item.distancia}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Botão de favorito */}
                  <TouchableOpacity
                    style={estilos.botaoFavorito}
                    onPress={() => alternarFavorito(item)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={
                        favoritado
                          ? "heart"
                          : "heart-outline"
                      }
                      size={23}
                      color={favoritado ? "#E91E63" : "#FFFFFF"}
                    />
                  </TouchableOpacity>
                </LinearGradient>
              </ImageBackground>
            </View>
          );
        })}

       {itensFiltrados.length === 0 && (
  <Text style={estilos.textoVazio}>
    {busca
      ? 'Nenhum restaurante encontrado.'
      : 'Você ainda não favoritou nenhum restaurante. Explore a aba Restaurantes e salve seus preferidos!'}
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
  },

  cartaoMapa: {
  height: 155,
  marginHorizontal: 26,
  marginTop: 10,
  borderRadius: 14,
  backgroundColor: 'transparent',
  overflow: 'hidden',
  elevation: 0,
  shadowColor: 'transparent',
  shadowOpacity: 0,
  shadowRadius: 0,
},

  aguaMapa: {
    position: "absolute",
    left: -20,
    top: 20,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#90CAF9",
  },

  parqueMapa: {
    position: "absolute",
    left: 70,
    top: 0,
    width: 85,
    height: 75,
    backgroundColor: "#8BC34A",
  },

  ruaHorizontalMapa: {
    position: "absolute",
    top: 85,
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: "#FFFFFF",
  },

  ruaDiagonalMapa: {
    position: "absolute",
    left: 115,
    top: -10,
    width: 8,
    height: 180,
    backgroundColor: "#FBC02D",
    transform: [{ rotate: "16deg" }],
  },

  envoltorioPino: {
    position: "absolute",
    top: 22,
    right: 85,
  },

  listaEnvoltorio: {
    paddingHorizontal: 28,
    gap: 16,
  },

  sombraCartao: {
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },

  imagemCartao: {
    height: 145,
    width: "100%",
  },

  sobreposicaoGradiente: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    justifyContent: "space-between",
  },

  areaCartao: {
    flex: 1,
    justifyContent: "space-between",
    paddingRight: 35,
  },

  informacoesTitulo: {
    paddingRight: 5,
  },

  tituloCartao: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "800",
  },

  linhaAvaliacao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },

  textoAvaliacao: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
  },

  linhaLocalizacao: {
    flexDirection: "row",
    alignItems: "center",
  },

  textoLocalizacao: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "700",
  },

  textoDistancia: {
    color: "#E0E0E0",
    fontSize: 9,
  },

  botaoFavorito: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },

  carregando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },

  textoCarregando: {
    fontSize: 12,
    color: CORES.textoSuave,
  },

  textoVazio: {
    textAlign: "center",
    color: CORES.textoSuave,
    fontSize: 13,
    paddingVertical: 25,
  },
});
