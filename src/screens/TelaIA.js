import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import api from '../servicos/api';
import { CORES } from '../tema/cores';

import {
  LISTA_RESTAURANTES,
  LISTA_PRATOS,
} from '../dados/dadosSimulados';

export default function TelaIA({ usuario, aoVoltar }) {
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [favoritos, setFavoritos] = useState([]);

  const [mensagens, setMensagens] = useState([
    {
      id: 'inicial',
      tipo: 'ia',
      texto: `Olá, ${usuario?.nome?.split(' ')[0] || 'tudo bem'}! Sou a assistente gastronômica do D'gusta! 

Quero conhecer seus gostos para encontrar pratos e restaurantes que combinam com você.

Me conta: qual tipo de comida você mais gosta?`,
    },
  ]);

  const listaRef = useRef(null);

  // Buscar favoritos do usuário
  useEffect(() => {
    const carregarFavoritos = async () => {
      try {
        const resposta = await api.get('/favoritos');

        setFavoritos(
          Array.isArray(resposta.data) ? resposta.data : []
        );
      } catch (erro) {
        console.log('Erro ao carregar favoritos:', erro.message);
      }
    };

    carregarFavoritos();
  }, []);

  // Montar contexto personalizado
  const montarContexto = (historico) => {
    const restaurantesFavoritos = favoritos
      .filter((item) => item.tipo === 'restaurante')
      .map((favorito) =>
        LISTA_RESTAURANTES.find(
          (item) => String(item.id) === String(favorito.item_id)
        )
      )
      .filter(Boolean)
      .map((item) => item.nome);

    const pratosFavoritos = favoritos
      .filter((item) => item.tipo === 'prato')
      .map((favorito) =>
        LISTA_PRATOS.find(
          (item) => String(item.id) === String(favorito.item_id)
        )
      )
      .filter(Boolean)
      .map((item) => item.nome);

    return JSON.stringify({
      usuario: {
        nome: usuario?.nome,
        cidade: usuario?.cidade,
      },

      restaurantesFavoritos,
      pratosFavoritos,

      catalogoRestaurantes: LISTA_RESTAURANTES.map((item) => ({
        nome: item.nome,
        categoria: item.categoria,
      })),

      catalogoPratos: LISTA_PRATOS.map((item) => ({
        nome: item.nome,
        restaurante: item.restaurante,
      })),

      historico: historico.slice(-10).map((item) => ({
        papel: item.tipo,
        mensagem: item.texto,
      })),
    });
  };

  // Enviar mensagem para a IA
  const enviarMensagem = async () => {
    const texto = mensagem.trim();

    if (!texto || carregando) return;

    const novaMensagem = {
      id: String(Date.now()),
      tipo: 'usuario',
      texto,
    };

    const historicoAtual = [...mensagens, novaMensagem];

    setMensagens(historicoAtual);
    setMensagem('');
    setCarregando(true);

    try {
      const resposta = await api.post('/ia/chat', {
        mensagem: texto,
        contexto: montarContexto(historicoAtual),
      });

      setMensagens((anteriores) => [
        ...anteriores,
        {
          id: String(Date.now() + 1),
          tipo: 'ia',
          texto: resposta.data.resposta,
        },
      ]);

    } catch (erro) {
      console.log(
        'Erro na conversa com a IA:',
        erro.response?.data || erro.message
      );

      setMensagens((anteriores) => [
        ...anteriores,
        {
          id: String(Date.now() + 1),
          tipo: 'ia',
          texto:
            erro.response?.data?.erro ||
            'Não consegui responder agora. Tente novamente!',
        },
      ]);

    } finally {
      setCarregando(false);
    }
  };

  // Rolar conversa para a última mensagem
  useEffect(() => {
    setTimeout(() => {
      listaRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [mensagens, carregando]);

  // Renderizar mensagem
  const renderizarMensagem = ({ item }) => {
    const mensagemUsuario = item.tipo === 'usuario';

    return (
      <View
        style={[
          estilos.linhaMensagem,
          mensagemUsuario
            ? estilos.mensagemUsuario
            : estilos.mensagemIA,
        ]}
      >
        {!mensagemUsuario && (
          <View style={estilos.iconeIA}>
            <Ionicons
              name="sparkles"
              size={17}
              color="#FFFFFF"
            />
          </View>
        )}

        <View
          style={[
            estilos.balao,
            mensagemUsuario
              ? estilos.balaoUsuario
              : estilos.balaoIA,
          ]}
        >
          <Text
            style={[
              estilos.textoMensagem,
              mensagemUsuario && estilos.textoMensagemUsuario,
            ]}
          >
            {item.texto}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={estilos.container}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      {/* Cabeçalho */}
      <View style={estilos.cabecalho}>
        <TouchableOpacity
          onPress={aoVoltar}
          style={estilos.botaoVoltar}
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color={CORES.azulMarinho}
          />
        </TouchableOpacity>

        <View style={estilos.infoCabecalho}>
          <View style={estilos.iconeCabecalho}>
            <Ionicons
              name="sparkles"
              size={22}
              color="#FFFFFF"
            />
          </View>

          <View>
            <Text style={estilos.titulo}>
              D'gusta IA
            </Text>

            <Text style={estilos.subtitulo}>
              Sua assistente gastronômica
            </Text>
          </View>
        </View>
      </View>

      {/* Conversa */}
      <FlatList
        ref={listaRef}
        data={mensagens}
        keyExtractor={(item) => item.id}
        renderItem={renderizarMensagem}
        contentContainerStyle={estilos.lista}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => listaRef.current?.scrollToEnd({ animated: true })}
      />

      {carregando && (
        <View style={estilos.carregando}>
          <ActivityIndicator
            size="small"
            color={CORES.azulMarinho}
          />

          <Text style={estilos.textoCarregando}>
            Preparando uma recomendação...
          </Text>
        </View>
      )}

      {/* Campo de mensagem */}
      <View style={estilos.areaEnvio}>
        <TextInput
          style={estilos.input}
          placeholder="Converse com a D'gusta IA..."
          placeholderTextColor={CORES.textoSuave}
          value={mensagem}
          onChangeText={setMensagem}
          multiline
          textAlignVertical="top"
          maxLength={1000}
          onFocus={() => setTimeout(() => listaRef.current?.scrollToEnd({ animated: true }), 250)}
        />

        <TouchableOpacity
          style={[
            estilos.botaoEnviar,
            !mensagem.trim() && estilos.botaoDesativado,
          ]}
          onPress={enviarMensagem}
          disabled={!mensagem.trim() || carregando}
        >
          <Ionicons
            name="send"
            size={19}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: CORES.primaria,
    gap: 14,
  },

  botaoVoltar: {
    padding: 5,
  },

  infoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  iconeCabecalho: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: CORES.azulMarinho,
    alignItems: 'center',
    justifyContent: 'center',
  },

  titulo: {
    fontSize: 17,
    fontWeight: '800',
    color: CORES.azulMarinho,
  },

  subtitulo: {
    fontSize: 11,
    color: CORES.textoSuave,
    marginTop: 2,
  },

  lista: {
    padding: 16,
    paddingBottom: 25,
    flexGrow: 1,
  },

  linhaMensagem: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 16,
    gap: 8,
  },

  mensagemUsuario: {
    justifyContent: 'flex-end',
  },

  mensagemIA: {
    justifyContent: 'flex-start',
  },

  iconeIA: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: CORES.azulMarinho,
    alignItems: 'center',
    justifyContent: 'center',
  },

  balao: {
    maxWidth: '82%',
    padding: 13,
    borderRadius: 16,
  },

  balaoIA: {
    backgroundColor: CORES.superficie,
    borderBottomLeftRadius: 4,
  },

  balaoUsuario: {
    backgroundColor: CORES.azulMarinho,
    borderBottomRightRadius: 4,
  },

  textoMensagem: {
    fontSize: 14,
    lineHeight: 21,
    color: CORES.textoEscuro,
  },

  textoMensagemUsuario: {
    color: '#FFFFFF',
  },

  carregando: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 10,
  },

  textoCarregando: {
    fontSize: 12,
    color: CORES.textoSuave,
  },

  areaEnvio: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
    backgroundColor: CORES.superficie,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },

  input: {
    flex: 1,
    minHeight: 45,
    maxHeight: 100,
    backgroundColor: CORES.fundo,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: CORES.textoEscuro,
  },

  botaoEnviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: CORES.azulMarinho,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botaoDesativado: {
    opacity: 0.4,
  },
});