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
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import CabecalhoAutenticacao from '../componentes/CabecalhoAutenticacao';
import { CORES } from '../tema/cores';

import api, { definirToken } from '../servicos/api';
import { LISTA_RESTAURANTES } from '../dados/dadosSimulados';

// Formata a data retornada pelo banco
function formatarDataHora(dataHora) {
  if (!dataHora) return 'Data não informada';

  const texto = String(dataHora).replace('T', ' ').replace('Z', '');

  const partes = texto.split(' ');
  const data = partes[0];
  const horario = partes[1] || '';

  const [ano, mes, dia] = data.split('-');

  if (!ano || !mes || !dia) {
    return texto;
  }

  return `${dia}/${mes}/${ano} às ${horario.slice(0, 5)}`;
}

// Descobre o nome do restaurante pelo CNPJ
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

  const [notificacoesAtivas, setNotificacoesAtivas] = useState(true);

  const [minhasReservas, setMinhasReservas] = useState(reservas);
  const [carregandoReservas, setCarregandoReservas] = useState(false);
  const [erroReservas, setErroReservas] = useState('');
  const [cancelandoId, setCancelandoId] = useState(null);

  // Buscar reservas reais do usuário no backend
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

  // Carregar reservas quando abrir o perfil
  useEffect(() => {
    carregarReservas();
  }, [carregarReservas]);

  // Salvar alterações dos dados pessoais
  const lidarSalvar = () => {
    if (!nome.trim() || !email.trim()) {
      Alert.alert(
        'Atenção',
        'Nome e e-mail não podem ficar vazios.'
      );
      return;
    }

    aoAtualizarUsuario({
      ...usuario,
      nome: nome.trim(),
      email: email.trim(),
      telefone: telefone.trim(),
      cidade: cidade.trim(),
    });

    setEstaEditando(false);

    Alert.alert(
      'Sucesso',
      'Seus dados foram atualizados.'
    );
  };

  // Cancelar uma reserva no banco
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

  // Limpar o token ao sair da conta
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
            aoSair();
          },
        },
      ]
    );
  };

  // Identificar a cor do status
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

        {/* Estatísticas */}

        <View style={estilos.linhaEstatisticas}>
          <View style={estilos.caixaEstatistica}>
            <Text style={estilos.numeroEstatistica}>3</Text>
            <Text style={estilos.rotuloEstatistica}>
              Favoritos
            </Text>
          </View>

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

          <View style={estilos.caixaEstatistica}>
            <Text style={estilos.numeroEstatistica}>4</Text>
            <Text style={estilos.rotuloEstatistica}>
              Pratos Salvos
            </Text>
          </View>
        </View>

        {/* Minhas reservas */}

        <View style={estilos.cartao}>
          <View style={estilos.cabecalhoCartao}>
            <Text style={estilos.tituloCartao}>
              Minhas Reservas
            </Text>

            <TouchableOpacity onPress={carregarReservas}>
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
                      {Number(
                        reserva.qtd_pessoas ??
                        reserva.quantidadePessoas ??
                        0
                      )}{' '}
                      {Number(
                        reserva.qtd_pessoas ??
                        reserva.quantidadePessoas ??
                        0
                      ) === 1 ? 'pessoa' : 'pessoas'}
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
                        onPress={() =>
                          lidarCancelarReserva(reserva)
                        }
                        disabled={
                          cancelandoId === reserva.id_reserva
                        }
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

        {/* Preferências */}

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

              <Text style={estilos.textoInterruptor}>
                Notificações de promoções e pratos
              </Text>
            </View>

            <Switch
              value={notificacoesAtivas}
              onValueChange={setNotificacoesAtivas}
              trackColor={{
                false: '#D0D0D0',
                true: CORES.primaria,
              }}
              thumbColor="#FFFFFF"
            />
          </View>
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
  },

  divisorEstatistica: {
    width: 1,
    height: 28,
    backgroundColor: '#E0E0E0',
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
});