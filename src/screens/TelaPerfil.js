import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import CabecalhoAutenticacao from '../componentes/CabecalhoAutenticacao';
import { CORES } from '../tema/cores';
import api, { definirToken } from '../servicos/api';

import {
  LISTA_RESTAURANTES,
  LISTA_PRATOS,
  LISTA_FAVORITOS,
} from '../dados/dadosSimulados';

// Exibir notificações também quando o aplicativo estiver aberto.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Formata a data retornada pelo banco.
function formatarDataHora(dataHora) {
  if (!dataHora) return 'Data não informada';

  const texto = String(dataHora).replace('T', ' ').replace('Z', '');
  const partes = texto.split(' ');
  const data = partes[0];
  const horario = partes[1] || '';
  const [ano, mes, dia] = data.split('-');

  if (!ano || !mes || !dia) return texto;

  return `${dia}/${mes}/${ano} às ${horario.slice(0, 5)}`;
}

// Descobre o nome do restaurante pelo CNPJ da reserva.
function encontrarNomeRestaurante(cnpj) {
  const restaurante = LISTA_RESTAURANTES.find(
    (item) => item.cnpj === cnpj
  );

  return restaurante?.nome || 'Restaurante';
}

export default function TelaPerfil({
  usuario,
  reservas = [],
  aoAtualizarUsuario,
  aoSair,
  aoFechar,
}) {
  const [estaEditando, setEstaEditando] = useState(false);

  const [nome, setNome] = useState(usuario?.nome || '');
  const [email, setEmail] = useState(usuario?.email || '');
  const [telefone, setTelefone] = useState(usuario?.telefone || '');
  const [cidade, setCidade] = useState(usuario?.cidade || '');

  const [notificacoesAtivas, setNotificacoesAtivas] = useState(false);
  const [carregandoNotificacoes, setCarregandoNotificacoes] = useState(true);

  const [minhasReservas, setMinhasReservas] = useState(reservas);
  const [carregandoReservas, setCarregandoReservas] = useState(false);
  const [erroReservas, setErroReservas] = useState('');
  const [cancelandoId, setCancelandoId] = useState(null);

  const [meusFavoritos, setMeusFavoritos] = useState([]);
  const [carregandoFavoritos, setCarregandoFavoritos] = useState(true);
  const [erroFavoritos, setErroFavoritos] = useState('');

  const [modalFavoritosVisivel, setModalFavoritosVisivel] = useState(false);
  const [tipoFavoritosSelecionado, setTipoFavoritosSelecionado] = useState('restaurante');

  // Buscar a preferência de notificações salva no banco.
  useEffect(() => {
    let ativo = true;

    const carregarPreferenciaNotificacoes = async () => {
      try {
        const resposta = await api.get('/usuarios/notificacoes/preferencia');

        if (ativo) {
          setNotificacoesAtivas(Boolean(resposta.data?.ativo));
        }
      } catch (erro) {
        console.log(
          'Não foi possível carregar a preferência de notificações:',
          erro.response?.data || erro.message
        );
      } finally {
        if (ativo) {
          setCarregandoNotificacoes(false);
        }
      }
    };

    carregarPreferenciaNotificacoes();

    return () => {
      ativo = false;
    };
  }, [usuario?.email]);

  // Pedir permissão do sistema e ativar/desativar notificações.
  const lidarAlterarNotificacoes = async (novoValor) => {
    setCarregandoNotificacoes(true);

    try {
      let expoPushToken = null;

      if (novoValor) {
        if (Platform.OS === 'android') {
          try {
            await Notifications.setNotificationChannelAsync('default', {
              name: "Notificações do D'gusta",
              importance: Notifications.AndroidImportance.MAX,
              vibrationPattern: [0, 250, 250, 250],
              lightColor: '#B87580',
            });
          } catch (erroCanal) {
            // O Expo Go para Android no SDK 58 pode falhar ao criar canais.
            // Como o canal personalizado não é essencial para salvar a preferência,
            // seguimos com a solicitação de permissão e o salvamento no backend.
            console.warn(
              'Não foi possível configurar o canal Android; continuando sem canal personalizado:',
              erroCanal?.message || erroCanal
            );
          }
        }

        const permissaoAtual = await Notifications.getPermissionsAsync();
        let statusPermissao = permissaoAtual.status;

        if (statusPermissao !== 'granted') {
          const permissaoSolicitada = await Notifications.requestPermissionsAsync();
          statusPermissao = permissaoSolicitada.status;
        }

        if (statusPermissao !== 'granted') {
          Alert.alert(
            'Permissão necessária',
            'Para receber notificações do D’gusta, permita notificações nas configurações do celular.'
          );
          return;
        }

        // O token remoto só existe depois que o projeto EAS estiver configurado.
        const projectId =
          Constants.expoConfig?.extra?.eas?.projectId ||
          Constants.easConfig?.projectId;

        if (projectId) {
          try {
            const tokenObtido = await Notifications.getExpoPushTokenAsync({
              projectId,
            });
            expoPushToken = tokenObtido.data;
          } catch (erroToken) {
            console.log(
              'Não foi possível obter o token push remoto:',
              erroToken.message
            );
          }
        }
      }

      await api.put('/usuarios/notificacoes/preferencia', {
        ativo: novoValor,
        expoPushToken,
      });

      setNotificacoesAtivas(novoValor);

      if (novoValor) {
        // A preferência já foi salva no backend. A notificação local é um teste
        // separado: se o Android/Expo Go falhar aqui, não tratamos como falha ao salvar.
        let notificacaoLocalEnviada = true;

        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "D'gusta",
              body: 'Notificações ativadas! Você está pronto para receber novidades.',
              sound: true,
            },
            trigger: null,
          });
        } catch (erroNotificacao) {
          notificacaoLocalEnviada = false;
          console.warn(
            'Preferência salva, mas não foi possível agendar a notificação local:',
            erroNotificacao?.message || erroNotificacao
          );
        }

        Alert.alert(
          'Preferências salvas',
          notificacaoLocalEnviada
            ? 'A permissão foi concedida e sua preferência foi salva.'
            : 'Sua preferência foi salva, mas o Android não conseguiu exibir a notificação de teste neste momento.'
        );
      } else {
        Alert.alert(
          'Notificações desativadas',
          'Você não receberá notificações do D’gusta enquanto esta opção estiver desligada.'
        );
      }
    } catch (erro) {
      console.log(
        'Erro ao alterar notificações:',
        erro.response?.data || erro.message
      );

      Alert.alert(
        'Erro',
        erro.response?.data?.mensagem ||
          'Não foi possível atualizar suas preferências de notificações.'
      );
    } finally {
      setCarregandoNotificacoes(false);
    }
  };

  // Enviar uma notificação local para testar o funcionamento no aparelho.
  const testarNotificacao = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "D'gusta — teste",
          body: 'Está tudo certo! Seu aparelho está recebendo notificações locais.',
          sound: true,
        },
        trigger: null,
      });
    } catch (erro) {
      console.log('Erro ao enviar notificação de teste:', erro.message);
      Alert.alert('Erro', 'Não foi possível enviar a notificação de teste.');
    }
  };

  // Abrir lista de favoritos.
  const abrirFavoritos = (tipo) => {
    setTipoFavoritosSelecionado(tipo);
    setModalFavoritosVisivel(true);
  };

  // Recuperar informações dos favoritos usando os IDs do banco.
  const itensFavoritosExibidos = meusFavoritos
    .filter((favorito) => favorito.tipo === tipoFavoritosSelecionado)
    .map((favorito) => {
      const catalogo =
        favorito.tipo === 'prato'
          ? LISTA_PRATOS
          : [...LISTA_FAVORITOS, ...LISTA_RESTAURANTES];

      const item = catalogo.find(
        (produto) => String(produto.id) === String(favorito.item_id)
      );

      return {
        id: String(favorito.item_id),
        tipo: favorito.tipo,
        nomeExibicao: item?.nome || item?.titulo || 'Item não encontrado',
        imagem: item?.imagem || null,
        categoria: item?.categoria || '',
        restaurante: item?.restaurante || '',
        localizacao: item?.localizacao || '',
        avaliacao: item?.avaliacao || '',
        distancia: item?.distancia || '',
        preco: item?.preco || item?.faixaPreco || '',
        descricao: item?.descricao || '',
      };
    });

  // Buscar reservas reais.
  const carregarReservas = useCallback(async () => {
    if (!usuario?.email) return;

    setCarregandoReservas(true);
    setErroReservas('');

    try {
      const resposta = await api.get('/reservas');

      const dados = Array.isArray(resposta.data)
        ? resposta.data
        : [];

      setMinhasReservas(dados);

    } catch (erro) {
      console.log(
        'Erro ao buscar reservas:',
        erro.response?.data || erro.message
      );

      setErroReservas(
        erro.response?.status === 401
          ? 'Sua sessão expirou. Entre novamente na sua conta.'
          : 'Não foi possível carregar suas reservas.'
      );

    } finally {
      setCarregandoReservas(false);
    }
  }, [usuario?.email]);

  useEffect(() => {
    carregarReservas();
  }, [carregarReservas]);

  // Buscar favoritos reais.
  const carregarFavoritos = useCallback(async () => {
    if (!usuario?.email) {
      setMeusFavoritos([]);
      setCarregandoFavoritos(false);
      return;
    }

    setCarregandoFavoritos(true);
    setErroFavoritos('');

    try {
      const resposta = await api.get('/favoritos');

      const dados = Array.isArray(resposta.data)
        ? resposta.data
        : Array.isArray(resposta.data?.favoritos)
          ? resposta.data.favoritos
          : [];

      setMeusFavoritos(dados);

    } catch (erro) {
      console.log(
        'Erro ao buscar favoritos:',
        erro.response?.data || erro.message
      );

      setErroFavoritos(
        erro.response?.status === 401
          ? 'Sua sessão expirou. Entre novamente na sua conta.'
          : 'Não foi possível carregar seus favoritos.'
      );

    } finally {
      setCarregandoFavoritos(false);
    }
  }, [usuario?.email]);

  useEffect(() => {
    carregarFavoritos();
  }, [carregarFavoritos]);

  // Quantidade de restaurantes e pratos salvos.
  const quantidadeRestaurantesFavoritos = meusFavoritos.filter(
    (favorito) => favorito.tipo === 'restaurante'
  ).length;

  const quantidadePratosFavoritos = meusFavoritos.filter(
    (favorito) => favorito.tipo === 'prato'
  ).length;

  // Salvar alterações dos dados pessoais.
  const lidarSalvar = async () => {
    if (!nome.trim() || !email.trim()) {
      Alert.alert(
        'Atenção',
        'Nome e e-mail não podem ficar vazios.'
      );
      return;
    }

    try {
      const resposta = await api.put(
        `/usuarios/${encodeURIComponent(usuario.email)}`,
        {
          nome: nome.trim(),
          telefone: telefone.trim() || null,
        }
      );

      const usuarioAtualizado = {
        ...usuario,
        ...resposta.data.usuario,
        cidade: cidade.trim(),
      };

      aoAtualizarUsuario?.(usuarioAtualizado);

      setEstaEditando(false);

      Alert.alert(
        'Sucesso!',
        'Seus dados foram atualizados no banco de dados.'
      );

    } catch (erro) {
      console.log(
        'Erro ao atualizar perfil:',
        erro.response?.data || erro.message
      );

      Alert.alert(
        'Erro',
        erro.response?.data?.mensagem ||
          'Não foi possível atualizar seus dados.'
      );
    }
  };

  // Cancelar uma reserva.
  const lidarCancelarReserva = (reserva) => {
    Alert.alert(
      'Cancelar reserva',
      'Tem certeza que deseja cancelar esta reserva?',
      [
        {
          text: 'Voltar',
          style: 'cancel',
        },
        {
          text: 'Cancelar reserva',
          style: 'destructive',

          onPress: async () => {
            const id = reserva.id_reserva;

            if (!id) {
              Alert.alert(
                'Erro',
                'Não foi possível identificar essa reserva.'
              );
              return;
            }

            setCancelandoId(id);

            try {
              await api.put(`/reservas/${id}`, {
                status: 'Cancelada',
              });

              setMinhasReservas((anteriores) =>
                anteriores.map((item) =>
                  item.id_reserva === id
                    ? { ...item, status: 'Cancelada' }
                    : item
                )
              );

              Alert.alert(
                'Reserva cancelada',
                'Sua reserva foi cancelada com sucesso.'
              );

            } catch (erro) {
              console.log(
                'Erro ao cancelar reserva:',
                erro.response?.data || erro.message
              );

              Alert.alert(
                'Erro',
                erro.response?.data?.mensagem ||
                  'Não foi possível cancelar a reserva.'
              );

            } finally {
              setCancelandoId(null);
            }
          },
        },
      ]
    );
  };

  // Sair da conta.
  const lidarSair = () => {
    Alert.alert(
      'Sair da conta',
      'Deseja realmente sair do D’gusta?',
      [
        {
          text: 'Voltar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',

          onPress: () => {
            definirToken(null);
            aoSair?.();
          },
        },
      ]
    );
  };

  // Identificar a cor do status da reserva.
  const obterEstiloStatus = (status) => {
    const valor = (status || 'Pendente').toLowerCase();

    if (valor.includes('confirmada')) {
      return estilos.etiquetaConfirmada;
    }

    if (
      valor.includes('cancelada') ||
      valor.includes('recusada')
    ) {
      return estilos.etiquetaCancelada;
    }

    return estilos.etiquetaPendente;
  };

  return (
    <View style={estilos.raiz}>

      <CabecalhoAutenticacao aoVoltar={aoFechar} />

      <ScrollView
        style={estilos.corpo}
        contentContainerStyle={estilos.conteudoCorpo}
        showsVerticalScrollIndicator={false}
      >

        {/* Informações do usuário */}

        <View style={estilos.secaoAvatar}>
          <View style={estilos.circuloAvatar}>
            <Ionicons
              name="person"
              size={44}
              color={CORES.azulMarinho}
            />
          </View>

          <Text style={estilos.nomeUsuario}>
            {usuario?.nome}
          </Text>

          <Text style={estilos.emailUsuario}>
            {usuario?.email}
          </Text>

          <Text style={estilos.seloMembro}>
            Membro desde {usuario?.membroDesde || 'Dezembro de 2026'}
          </Text>
        </View>

        {/* Estatísticas clicáveis */}

        <View style={estilos.linhaEstatisticas}>

          <TouchableOpacity
            style={estilos.caixaEstatistica}
            activeOpacity={0.7}
            onPress={() => abrirFavoritos('restaurante')}
          >
            <Text style={estilos.numeroEstatistica}>
              {carregandoFavoritos || erroFavoritos
                ? '—'
                : quantidadeRestaurantesFavoritos}
            </Text>

            <Text style={estilos.rotuloEstatistica}>
              Restaurantes
            </Text>

            <Text style={estilos.dicaEstatistica}>
              Toque para ver
            </Text>
          </TouchableOpacity>

          <View style={estilos.divisorEstatistica} />

          <View style={estilos.caixaEstatistica}>
            <Text style={estilos.numeroEstatistica}>
              {minhasReservas.length}
            </Text>

            <Text style={estilos.rotuloEstatistica}>
              Reservas
            </Text>
          </View>

          <View style={estilos.divisorEstatistica} />

          <TouchableOpacity
            style={estilos.caixaEstatistica}
            activeOpacity={0.7}
            onPress={() => abrirFavoritos('prato')}
          >
            <Text style={estilos.numeroEstatistica}>
              {carregandoFavoritos || erroFavoritos
                ? '—'
                : quantidadePratosFavoritos}
            </Text>

            <Text style={estilos.rotuloEstatistica}>
              Pratos Salvos
            </Text>

            <Text style={estilos.dicaEstatistica}>
              Toque para ver
            </Text>
          </TouchableOpacity>

        </View>

        {erroFavoritos ? (
          <View style={estilos.avisoFavoritos}>
            <Text style={estilos.textoAvisoFavoritos}>
              {erroFavoritos}
            </Text>

            <TouchableOpacity onPress={carregarFavoritos}>
              <Text style={estilos.linkTentarFavoritos}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Minhas reservas */}

        <View style={estilos.cartao}>
          <View style={estilos.cabecalhoCartao}>
            <Text style={estilos.tituloCartao}>
              Minhas Reservas
            </Text>

            <TouchableOpacity
              onPress={() => {
                carregarReservas();
                carregarFavoritos();
              }}
            >
              <Ionicons
                name="refresh-outline"
                size={21}
                color={CORES.azulMarinho}
              />
            </TouchableOpacity>
          </View>

          {carregandoReservas ? (
            <View style={estilos.estadoReservas}>
              <ActivityIndicator
                size="large"
                color={CORES.azulMarinho}
              />

              <Text style={estilos.textoEstado}>
                Carregando suas reservas...
              </Text>
            </View>

          ) : erroReservas ? (
            <View style={estilos.estadoReservas}>
              <Ionicons
                name="alert-circle-outline"
                size={28}
                color={CORES.erro}
              />

              <Text style={estilos.textoEstado}>
                {erroReservas}
              </Text>

              <TouchableOpacity
                style={estilos.botaoTentar}
                onPress={carregarReservas}
              >
                <Text style={estilos.textoBotaoTentar}>
                  Tentar novamente
                </Text>
              </TouchableOpacity>
            </View>

          ) : minhasReservas.length === 0 ? (
            <View style={estilos.estadoReservas}>
              <Ionicons
                name="calendar-outline"
                size={34}
                color={CORES.textoSuave}
              />

              <Text style={estilos.textoEstado}>
                Você ainda não possui reservas.
              </Text>
            </View>

          ) : (
            minhasReservas.map((reserva, index) => {
              const status = reserva.status || 'Pendente';

              const podeCancelar =
                !status.toLowerCase().includes('cancelada') &&
                !status.toLowerCase().includes('recusada');

              const quantidadePessoas = Number(
                reserva.qtd_pessoas ??
                reserva.quantidadePessoas ??
                0
              );

              return (
                <View
                  key={reserva.id_reserva || reserva.id || index}
                  style={estilos.itemReserva}
                >
                  <View style={estilos.conteudoReserva}>
                    <Text style={estilos.tituloReserva}>
                      {encontrarNomeRestaurante(reserva.cnpj)}
                    </Text>

                    <Text style={estilos.detalheReserva}>
                      {reserva.data_hora
                        ? formatarDataHora(reserva.data_hora)
                        : `${reserva.data || ''} às ${reserva.horario || ''}`}
                    </Text>

                    <Text style={estilos.detalheReserva}>
                      {quantidadePessoas}{' '}
                      {quantidadePessoas === 1 ? 'pessoa' : 'pessoas'}
                    </Text>
                  </View>

                  <View style={estilos.acoesReserva}>
                    <View
                      style={[
                        estilos.etiquetaReserva,
                        obterEstiloStatus(status),
                      ]}
                    >
                      <Text style={estilos.textoEtiquetaReserva}>
                        {status}
                      </Text>
                    </View>

                    {podeCancelar && (
                      <TouchableOpacity
                        style={estilos.botaoCancelar}
                        onPress={() => lidarCancelarReserva(reserva)}
                        disabled={cancelandoId === reserva.id_reserva}
                      >
                        {cancelandoId === reserva.id_reserva ? (
                          <ActivityIndicator
                            size="small"
                            color={CORES.erro}
                          />
                        ) : (
                          <Text style={estilos.textoBotaoCancelar}>
                            Cancelar
                          </Text>
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Dados pessoais */}

        <View style={estilos.cartao}>
          <View style={estilos.cabecalhoCartao}>
            <Text style={estilos.tituloCartao}>
              Dados Pessoais
            </Text>

            <TouchableOpacity
              onPress={() => {
                if (estaEditando) {
                  setNome(usuario?.nome || '');
                  setEmail(usuario?.email || '');
                  setTelefone(usuario?.telefone || '');
                  setCidade(usuario?.cidade || '');
                  setEstaEditando(false);
                } else {
                  setEstaEditando(true);
                }
              }}
            >
              <Text style={estilos.linkEditar}>
                {estaEditando ? 'Cancelar' : 'Editar'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={estilos.rotulo}>
            Nome completo
          </Text>

          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={nome}
              onChangeText={setNome}
              placeholder="Seu nome"
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons
                name="person-outline"
                size={18}
                color={CORES.textoSuave}
              />

              <Text style={estilos.valorInfo}>
                {usuario?.nome}
              </Text>
            </View>
          )}

          <Text style={estilos.rotulo}>
            E-mail
          </Text>

          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={email}
              editable={false}
              autoCapitalize="none"
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={CORES.textoSuave}
              />

              <Text style={estilos.valorInfo}>
                {usuario?.email}
              </Text>
            </View>
          )}

          <Text style={estilos.rotulo}>
            Telefone
          </Text>

          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons
                name="call-outline"
                size={18}
                color={CORES.textoSuave}
              />

              <Text style={estilos.valorInfo}>
                {usuario?.telefone || 'Não informado'}
              </Text>
            </View>
          )}

          <Text style={estilos.rotulo}>
            Cidade / Região
          </Text>

          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={cidade}
              onChangeText={setCidade}
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons
                name="location-outline"
                size={18}
                color={CORES.textoSuave}
              />

              <Text style={estilos.valorInfo}>
                {usuario?.cidade || 'Não informada'}
              </Text>
            </View>
          )}

          {estaEditando && (
            <TouchableOpacity
              style={estilos.botaoSalvar}
              onPress={lidarSalvar}
            >
              <Text style={estilos.textoBotaoSalvar}>
                Salvar Alterações
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Preferências e notificações */}

        <View style={estilos.cartao}>
          <Text
            style={[
              estilos.tituloCartao,
              { marginBottom: 12 },
            ]}
          >
            Preferências
          </Text>

          <View style={estilos.linhaInterruptor}>
            <View style={estilos.grupoRotuloInterruptor}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={CORES.textoEscuro}
              />

              <View style={estilos.textoPreferenciaContainer}>
                <Text style={estilos.textoInterruptor}>
                  Notificações de promoções e pratos
                </Text>

                <Text style={estilos.descricaoNotificacoes}>
                  Autorize o D'gusta a enviar avisos neste aparelho.
                </Text>
              </View>
            </View>

            {carregandoNotificacoes ? (
              <ActivityIndicator
                size="small"
                color={CORES.azulMarinho}
              />
            ) : (
              <Switch
                value={notificacoesAtivas}
                onValueChange={lidarAlterarNotificacoes}
                disabled={carregandoNotificacoes}
                trackColor={{
                  false: '#D0D0D0',
                  true: CORES.primaria,
                }}
                thumbColor="#FFFFFF"
              />
            )}
          </View>

          <TouchableOpacity
            style={[
              estilos.botaoTesteNotificacao,
              !notificacoesAtivas && estilos.botaoTesteDesativado,
            ]}
            onPress={testarNotificacao}
            disabled={!notificacoesAtivas || carregandoNotificacoes}
          >
            <Ionicons
              name="paper-plane-outline"
              size={16}
              color={CORES.azulMarinho}
            />

            <Text style={estilos.textoBotaoTesteNotificacao}>
              Enviar notificação de teste
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sair */}

        <TouchableOpacity
          style={estilos.botaoSair}
          onPress={lidarSair}
        >
          <Ionicons
            name="log-out-outline"
            size={20}
            color={CORES.erro}
          />

          <Text style={estilos.textoBotaoSair}>
            Sair da conta
          </Text>
        </TouchableOpacity>

      </ScrollView>

      {/* Modal de favoritos */}

      <Modal
        visible={modalFavoritosVisivel}
        transparent
        animationType="slide"
        onRequestClose={() => setModalFavoritosVisivel(false)}
      >
        <View style={estilos.fundoModal}>
          <View style={estilos.modalFavoritos}>

            <View style={estilos.cabecalhoModal}>
              <View style={estilos.titulosModal}>
                <Text style={estilos.tituloModal}>
                  {tipoFavoritosSelecionado === 'restaurante'
                    ? 'Meus restaurantes'
                    : 'Meus pratos salvos'}
                </Text>

                <Text style={estilos.subtituloModal}>
                  {itensFavoritosExibidos.length}{' '}
                  {itensFavoritosExibidos.length === 1
                    ? 'item salvo'
                    : 'itens salvos'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setModalFavoritosVisivel(false)}
              >
                <Ionicons
                  name="close-circle"
                  size={30}
                  color={CORES.azulMarinho}
                />
              </TouchableOpacity>
            </View>

            {carregandoFavoritos ? (
              <View style={estilos.estadoModal}>
                <ActivityIndicator
                  size="large"
                  color={CORES.azulMarinho}
                />

                <Text style={estilos.textoEstadoModal}>
                  Carregando seus favoritos...
                </Text>
              </View>

            ) : erroFavoritos ? (
              <View style={estilos.estadoModal}>
                <Ionicons
                  name="alert-circle-outline"
                  size={32}
                  color={CORES.erro}
                />

                <Text style={estilos.textoEstadoModal}>
                  {erroFavoritos}
                </Text>

                <TouchableOpacity onPress={carregarFavoritos}>
                  <Text style={estilos.linkTentarFavoritos}>
                    Tentar novamente
                  </Text>
                </TouchableOpacity>
              </View>

            ) : itensFavoritosExibidos.length === 0 ? (
              <View style={estilos.estadoModal}>
                <Ionicons
                  name="heart-outline"
                  size={42}
                  color={CORES.textoSuave}
                />

                <Text style={estilos.textoEstadoModal}>
                  Você ainda não salvou{' '}
                  {tipoFavoritosSelecionado === 'restaurante'
                    ? 'nenhum restaurante'
                    : 'nenhum prato'}.
                </Text>
              </View>

            ) : (
              <ScrollView
                style={estilos.listaFavoritos}
                showsVerticalScrollIndicator={false}
              >
                {itensFavoritosExibidos.map((item) => (
                  <View
                    key={`${item.tipo}-${item.id}`}
                    style={estilos.itemFavorito}
                  >
                    {item.imagem ? (
                      <Image
                        source={{ uri: item.imagem }}
                        style={estilos.imagemFavorito}
                      />
                    ) : (
                      <View
                        style={[
                          estilos.imagemFavorito,
                          estilos.imagemSemFoto,
                        ]}
                      >
                        <Ionicons
                          name="image-outline"
                          size={26}
                          color={CORES.textoSuave}
                        />
                      </View>
                    )}

                    <View style={estilos.infoFavorito}>
                      <Text
                        style={estilos.nomeFavorito}
                        numberOfLines={2}
                      >
                        {item.nomeExibicao}
                      </Text>

                      {!!item.restaurante && (
                        <Text style={estilos.detalheFavorito}>
                          {item.restaurante}
                        </Text>
                      )}

                      {!!item.categoria && (
                        <Text style={estilos.detalheFavorito}>
                          {item.categoria}
                        </Text>
                      )}

                      {!!item.localizacao && (
                        <Text style={estilos.detalheFavorito}>
                          {item.localizacao}
                        </Text>
                      )}

                      <View style={estilos.linhaDetalhesFavorito}>
                        {!!item.avaliacao && (
                          <View style={estilos.infoComIcone}>
                            <Ionicons
                              name="star"
                              size={12}
                              color={CORES.estrela}
                            />

                            <Text style={estilos.detalheFavorito}>
                              {item.avaliacao}
                            </Text>
                          </View>
                        )}

                        {!!item.preco && (
                          <Text style={estilos.detalheFavorito}>
                            {item.preco}
                          </Text>
                        )}
                      </View>

                      {!!item.descricao && (
                        <Text
                          style={estilos.descricaoFavorito}
                          numberOfLines={3}
                        >
                          {item.descricao}
                        </Text>
                      )}
                    </View>

                    <Ionicons
                      name="heart"
                      size={20}
                      color="#E91E63"
                    />
                  </View>
                ))}
              </ScrollView>
            )}

            <TouchableOpacity
              style={estilos.botaoFecharModal}
              onPress={() => setModalFavoritosVisivel(false)}
            >
              <Text style={estilos.textoBotaoFechar}>
                Fechar
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </View>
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
    paddingHorizontal: 24,
    paddingBottom: 42,
  },

  secaoAvatar: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 18,
  },

  circuloAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: CORES.primaria,
    borderWidth: 3,
    borderColor: CORES.azulMarinho,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  nomeUsuario: {
    fontSize: 20,
    fontWeight: '800',
    color: CORES.azulMarinho,
  },

  emailUsuario: {
    fontSize: 13,
    color: CORES.textoSuave,
    marginTop: 2,
  },

  seloMembro: {
    fontSize: 11,
    color: CORES.textoEscuro,
    backgroundColor: '#EAEAEA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },

  linhaEstatisticas: {
    flexDirection: 'row',
    backgroundColor: CORES.superficie,
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E2E2',
    alignItems: 'center',
  },

  caixaEstatistica: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 2,
  },

  numeroEstatistica: {
    fontSize: 18,
    fontWeight: '800',
    color: CORES.azulMarinho,
  },

  rotuloEstatistica: {
    fontSize: 11,
    color: CORES.textoSuave,
    marginTop: 2,
    textAlign: 'center',
  },

  dicaEstatistica: {
    fontSize: 9,
    color: CORES.linkAzul,
    marginTop: 3,
  },

  divisorEstatistica: {
    width: 1,
    height: 28,
    backgroundColor: '#E0E0E0',
  },

  avisoFavoritos: {
    alignItems: 'center',
    marginTop: -7,
    marginBottom: 14,
    gap: 4,
  },

  textoAvisoFavoritos: {
    fontSize: 11,
    color: CORES.erro,
    textAlign: 'center',
  },

  linkTentarFavoritos: {
    fontSize: 11,
    color: CORES.linkAzul,
    fontWeight: '700',
  },

  cartao: {
    backgroundColor: CORES.superficie,
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E2E2',
    marginBottom: 16,
  },

  cabecalhoCartao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  tituloCartao: {
    fontSize: 15,
    fontWeight: '700',
    color: CORES.azulMarinho,
  },

  estadoReservas: {
    alignItems: 'center',
    paddingVertical: 22,
    gap: 10,
  },

  textoEstado: {
    fontSize: 13,
    color: CORES.textoSuave,
    textAlign: 'center',
  },

  botaoTentar: {
    backgroundColor: CORES.primaria,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },

  textoBotaoTentar: {
    color: CORES.azulMarinho,
    fontWeight: '700',
    fontSize: 12,
  },

  itemReserva: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 10,
  },

  conteudoReserva: {
    flex: 1,
  },

  tituloReserva: {
    fontSize: 13,
    fontWeight: '700',
    color: CORES.textoEscuro,
  },

  detalheReserva: {
    fontSize: 11.5,
    color: CORES.textoSuave,
    marginTop: 4,
  },

  acoesReserva: {
    alignItems: 'flex-end',
    gap: 8,
  },

  etiquetaReserva: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },

  etiquetaPendente: {
    backgroundColor: '#FFF3CD',
  },

  etiquetaConfirmada: {
    backgroundColor: '#E8F5E9',
  },

  etiquetaCancelada: {
    backgroundColor: '#FFEBEE',
  },

  textoEtiquetaReserva: {
    fontSize: 11,
    fontWeight: '700',
    color: CORES.textoEscuro,
  },

  botaoCancelar: {
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  textoBotaoCancelar: {
    fontSize: 11,
    fontWeight: '700',
    color: CORES.erro,
  },

  linkEditar: {
    fontSize: 13,
    fontWeight: '600',
    color: CORES.linkAzul,
  },

  rotulo: {
    fontSize: 12,
    fontWeight: '600',
    color: CORES.textoSuave,
    marginBottom: 4,
    marginTop: 8,
  },

  linhaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 8,
  },

  valorInfo: {
    fontSize: 14,
    color: CORES.textoEscuro,
    fontWeight: '500',
  },

  campoTexto: {
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 13,
    color: CORES.textoEscuro,
    marginBottom: 4,
  },

  botaoSalvar: {
    backgroundColor: CORES.botaoEscuro,
    borderRadius: 8,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },

  textoBotaoSalvar: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },

  linhaInterruptor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  grupoRotuloInterruptor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    paddingRight: 8,
  },

  textoInterruptor: {
    fontSize: 13,
    color: CORES.textoEscuro,
  },

  textoPreferenciaContainer: {
    flex: 1,
  },

  descricaoNotificacoes: {
    fontSize: 10,
    color: CORES.textoSuave,
    marginTop: 3,
    lineHeight: 14,
  },

  botaoTesteNotificacao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: CORES.primaria,
    borderRadius: 9,
    paddingVertical: 10,
    marginTop: 14,
  },

  botaoTesteDesativado: {
    opacity: 0.4,
  },

  textoBotaoTesteNotificacao: {
    color: CORES.azulMarinho,
    fontSize: 12,
    fontWeight: '700',
  },

  botaoSair: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#FFCDD2',
    borderRadius: 10,
    height: 46,
    gap: 8,
    marginTop: 4,
  },

  textoBotaoSair: {
    color: CORES.erro,
    fontSize: 14,
    fontWeight: '700',
  },

  // Estilos do modal de favoritos.

  fundoModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },

  modalFavoritos: {
    width: '100%',
    maxHeight: '82%',
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 18,
  },

  cabecalhoModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  titulosModal: {
    flex: 1,
  },

  tituloModal: {
    fontSize: 19,
    fontWeight: '800',
    color: CORES.azulMarinho,
  },

  subtituloModal: {
    fontSize: 12,
    color: CORES.textoSuave,
    marginTop: 3,
  },

  listaFavoritos: {
    flexGrow: 0,
  },

  itemFavorito: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    gap: 10,
  },

  imagemFavorito: {
    width: 78,
    height: 78,
    borderRadius: 12,
    backgroundColor: '#EEEEEE',
  },

  imagemSemFoto: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoFavorito: {
    flex: 1,
  },

  nomeFavorito: {
    fontSize: 13,
    fontWeight: '800',
    color: CORES.textoEscuro,
  },

  detalheFavorito: {
    fontSize: 11,
    color: CORES.textoSuave,
    marginTop: 3,
  },

  linhaDetalhesFavorito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },

  infoComIcone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  descricaoFavorito: {
    fontSize: 11,
    lineHeight: 15,
    color: CORES.textoEscuro,
    marginTop: 5,
  },

  estadoModal: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 10,
  },

  textoEstadoModal: {
    fontSize: 13,
    color: CORES.textoSuave,
    textAlign: 'center',
  },

  botaoFecharModal: {
    height: 44,
    borderRadius: 10,
    backgroundColor: CORES.azulMarinho,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },

  textoBotaoFechar: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});