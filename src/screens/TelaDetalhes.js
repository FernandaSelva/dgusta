import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import {
  DIAS_DISPONIVEIS,
  HORARIOS_DISPONIVEIS,
} from '../dados/dadosSimulados';

import { CORES } from '../tema/cores';
import api from '../servicos/api';

export default function TelaDetalhes({
  item,
  usuario,
  aoVoltar,
  aoConfirmarReserva,
}) {
  const ehPrato = item?.tipo === 'prato';

  const titulo = ehPrato
    ? item?.nome
    : item?.titulo || item?.nome;

  const subtitulo = ehPrato
    ? `Servido em ${item?.restaurante}`
    : item?.categoria
      ? `Restaurante • ${item.categoria}`
      : 'Restaurante em destaque';

  const [diaSelecionado, setDiaSelecionado] = useState(
    DIAS_DISPONIVEIS[0]
  );

  const [horarioSelecionado, setHorarioSelecionado] = useState(
    HORARIOS_DISPONIVEIS[3]
  );

  const [quantidadePessoas, setQuantidadePessoas] = useState(2);
  const [observacao, setObservacao] = useState('');
  const [confirmada, setConfirmada] = useState(false);
  const [salvandoReserva, setSalvandoReserva] = useState(false);

  // Enviar reserva para o backend
  const lidarConfirmacao = async () => {
    // Verificar se o cliente está conectado
    if (!usuario?.email) {
      Alert.alert(
        'Faça login',
        'Você precisa entrar na sua conta para realizar uma reserva.'
      );
      return;
    }

    // Identificar o CNPJ do restaurante
    const cnpjRestaurante =
      item?.cnpj || item?.restauranteCnpj;

    if (!cnpjRestaurante) {
      Alert.alert(
        'Restaurante indisponível',
        'Este estabelecimento ainda não está vinculado ao banco de dados.'
      );
      return;
    }

    // Verificar se a data está disponível
    if (!diaSelecionado?.dataISO) {
      Alert.alert(
        'Data inválida',
        'Não foi possível identificar a data selecionada. Confira as datas disponíveis.'
      );
      return;
    }

    if (salvandoReserva) {
      return;
    }

    setSalvandoReserva(true);

    try {
      // Montar data e horário para o PostgreSQL
      const dataHora =
        `${diaSelecionado.dataISO}T${horarioSelecionado}:00`;

      // Enviar os dados para o backend
      const resposta = await api.post('/reservas', {
        cnpj: cnpjRestaurante,
        data_hora: dataHora,
        qtd_pessoas: quantidadePessoas,
      });

      const reservaBanco = resposta.data.reserva;

      // Dados da reserva retornados pelo banco
      const dadosReserva = {
        id: reservaBanco.id_reserva,
        alvoId: item?.id,
        tituloAlvo: titulo,
        tipoAlvo: ehPrato ? 'Prato' : 'Restaurante',
        diaSemana: diaSelecionado.diaSemana,
        data: diaSelecionado.data,
        horario: horarioSelecionado,
        quantidadePessoas: quantidadePessoas,
        observacao: observacao.trim(),
        nomeCliente: usuario.nome,
        status: reservaBanco.status,
      };

      // Atualizar o estado do aplicativo
      if (aoConfirmarReserva) {
        aoConfirmarReserva(dadosReserva);
      }

      setConfirmada(true);

      Alert.alert(
        'Reserva solicitada!',
        `${titulo}

Dia: ${diaSelecionado.diaSemana}, ${diaSelecionado.data}
Horário: ${horarioSelecionado}
Pessoas: ${quantidadePessoas}

Status: ${reservaBanco.status}`
      );

    } catch (erro) {
      console.log(
        'Erro ao cadastrar reserva:',
        erro.response?.data || erro.message
      );

      const mensagem =
        erro.response?.data?.mensagem ||
        erro.response?.data?.erro ||
        'Não foi possível realizar sua reserva. Tente novamente.';

      Alert.alert('Erro na reserva', mensagem);

    } finally {
      setSalvandoReserva(false);
    }
  };

  return (
    <View style={estilos.raiz}>
      <ScrollView
        style={estilos.rolagem}
        contentContainerStyle={estilos.conteudoRolagem}
        showsVerticalScrollIndicator={false}
      >
        {/* Imagem principal */}
        <ImageBackground
          source={{ uri: item?.imagem }}
          style={estilos.imagemDestaque}
        >
          <LinearGradient
            colors={[
              'rgba(0,0,0,0.45)',
              'transparent',
              'rgba(0,0,0,0.75)',
            ]}
            style={estilos.sobreposicaoDestaque}
          >
            <View style={estilos.barraSuperior}>
              <TouchableOpacity
                style={estilos.circuloVoltar}
                onPress={aoVoltar}
              >
                <Ionicons
                  name="arrow-back"
                  size={22}
                  color={CORES.azulMarinho}
                />
              </TouchableOpacity>

              <View style={estilos.pilulaTipo}>
                <Text style={estilos.textoPilulaTipo}>
                  {ehPrato ? 'PRATO' : 'RESTAURANTE'}
                </Text>
              </View>
            </View>

            <View>
              <Text style={estilos.tituloDestaque}>
                {titulo}
              </Text>

              <Text style={estilos.subtituloDestaque}>
                {subtitulo}
              </Text>
            </View>
          </LinearGradient>
        </ImageBackground>

        <View style={estilos.corpo}>
          {/* Informações do estabelecimento */}
          <View style={estilos.faixaMetricas}>
            <View style={estilos.etiquetaMetrica}>
              <Ionicons
                name="star"
                size={15}
                color={CORES.estrela}
              />

              <Text style={estilos.textoEtiquetaMetrica}>
                {item?.avaliacao || '4.8'}
              </Text>
            </View>

            {item?.distancia && (
              <View style={estilos.etiquetaMetrica}>
                <Ionicons
                  name="location-outline"
                  size={15}
                  color={CORES.azulMarinho}
                />

                <Text style={estilos.textoEtiquetaMetrica}>
                  {item.distancia}
                </Text>
              </View>
            )}

            {ehPrato && item?.preco && (
              <View style={estilos.etiquetaMetrica}>
                <Ionicons
                  name="pricetag-outline"
                  size={15}
                  color={CORES.azulMarinho}
                />

                <Text style={estilos.textoEtiquetaMetrica}>
                  {item.preco}
                </Text>
              </View>
            )}

            {!ehPrato && item?.horarioFuncionamento && (
              <View style={estilos.etiquetaMetrica}>
                <Ionicons
                  name="time-outline"
                  size={15}
                  color={CORES.azulMarinho}
                />

                <Text style={estilos.textoEtiquetaMetrica}>
                  {item.horarioFuncionamento}
                </Text>
              </View>
            )}
          </View>

          {/* Sobre */}
          <View style={estilos.cartao}>
            <Text style={estilos.tituloSecao}>
              Sobre
            </Text>

            <Text style={estilos.textoDescricao}>
              {item?.descricao ||
                'Opção selecionada no D’gusta com ótima avaliação e preparo especial.'}
            </Text>

            {item?.localizacao && (
              <View style={estilos.linhaEndereco}>
                <Ionicons
                  name="navigate-outline"
                  size={16}
                  color={CORES.laranjaDestaque}
                />

                <Text style={estilos.textoEndereco}>
                  {item.localizacao}
                </Text>
              </View>
            )}
          </View>

          {/* Formulário de reserva */}
          <View style={estilos.cartao}>
            <Text style={estilos.tituloSecao}>
              {ehPrato
                ? 'Reservar mesa / pedido para este prato'
                : 'Reservar dia e horário'}
            </Text>

            <Text style={estilos.textoAjuda}>
              Escolha o dia, o horário e a quantidade de pessoas.
            </Text>

            {/* Selecionar dia */}
            <Text style={estilos.subRotulo}>
              Selecione o dia
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={estilos.linhaDias}
            >
              {DIAS_DISPONIVEIS.map((dia) => {
                const ativo = diaSelecionado.id === dia.id;

                return (
                  <TouchableOpacity
                    key={dia.id}
                    style={[
                      estilos.cartaoDia,
                      ativo && estilos.cartaoDiaAtivo,
                    ]}
                    onPress={() => {
                      setDiaSelecionado(dia);
                      setConfirmada(false);
                    }}
                  >
                    <Text
                      style={[
                        estilos.diaSemana,
                        ativo && estilos.textoAtivo,
                      ]}
                    >
                      {dia.diaSemana}
                    </Text>

                    <Text
                      style={[
                        estilos.dataDia,
                        ativo && estilos.textoAtivo,
                      ]}
                    >
                      {dia.data}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Selecionar horário */}
            <Text style={estilos.subRotulo}>
              Selecione o horário
            </Text>

            <View style={estilos.gradeHorarios}>
              {HORARIOS_DISPONIVEIS.map((horario) => {
                const ativo = horarioSelecionado === horario;

                return (
                  <TouchableOpacity
                    key={horario}
                    style={[
                      estilos.etiquetaHorario,
                      ativo && estilos.etiquetaHorarioAtiva,
                    ]}
                    onPress={() => {
                      setHorarioSelecionado(horario);
                      setConfirmada(false);
                    }}
                  >
                    <Text
                      style={[
                        estilos.textoHorario,
                        ativo && estilos.textoAtivo,
                      ]}
                    >
                      {horario}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quantidade de pessoas */}
            <Text style={estilos.subRotulo}>
              Quantidade de pessoas
            </Text>

            <View style={estilos.linhaPessoas}>
              <TouchableOpacity
                style={estilos.botaoPessoa}
                onPress={() => {
                  setQuantidadePessoas((anterior) =>
                    Math.max(1, anterior - 1)
                  );
                  setConfirmada(false);
                }}
              >
                <Ionicons
                  name="remove"
                  size={18}
                  color={CORES.azulMarinho}
                />
              </TouchableOpacity>

              <Text style={estilos.contagemPessoas}>
                {quantidadePessoas}{' '}
                {quantidadePessoas === 1 ? 'pessoa' : 'pessoas'}
              </Text>

              <TouchableOpacity
                style={estilos.botaoPessoa}
                onPress={() => {
                  setQuantidadePessoas((anterior) =>
                    Math.min(12, anterior + 1)
                  );
                  setConfirmada(false);
                }}
              >
                <Ionicons
                  name="add"
                  size={18}
                  color={CORES.azulMarinho}
                />
              </TouchableOpacity>
            </View>

            {/* Observação */}
            <Text style={estilos.subRotulo}>
              Observação (opcional)
            </Text>

            <TextInput
              style={estilos.campoObservacao}
              placeholder="Ex.: mesa perto da janela, sem cebola..."
              placeholderTextColor="#A5A5A5"
              value={observacao}
              onChangeText={setObservacao}
            />

            {/* Resumo */}
            <View style={estilos.caixaResumo}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={CORES.azulMarinho}
              />

              <Text style={estilos.textoResumo}>
                {diaSelecionado.diaSemana}, {diaSelecionado.data}
                {' '}às {horarioSelecionado} • {quantidadePessoas}
                {' '}
                {quantidadePessoas === 1 ? 'pessoa' : 'pessoas'}
              </Text>
            </View>

            {/* Confirmação visual */}
            {confirmada && (
              <View style={estilos.faixaConfirmada}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={CORES.sucesso}
                />

                <Text style={estilos.textoConfirmada}>
                  Reserva registrada para {diaSelecionado.data} às {horarioSelecionado}!
                </Text>
              </View>
            )}

            {/* Botão de confirmação */}
            <TouchableOpacity
              style={[
                estilos.botaoConfirmar,
                salvandoReserva && { opacity: 0.7 },
              ]}
              onPress={lidarConfirmacao}
              disabled={salvandoReserva}
            >
              {salvandoReserva ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={estilos.textoBotaoConfirmar}>
                  Confirmar Reserva
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  rolagem: {
    flex: 1,
  },

  conteudoRolagem: {
    paddingBottom: 36,
  },

  imagemDestaque: {
    width: '100%',
    height: 250,
  },

  sobreposicaoDestaque: {
    flex: 1,
    paddingTop: 46,
    paddingHorizontal: 20,
    paddingBottom: 28,
    justifyContent: 'space-between',
  },

  barraSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  circuloVoltar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pilulaTipo: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },

  textoPilulaTipo: {
    fontSize: 11,
    fontWeight: '800',
    color: CORES.azulMarinho,
  },

  tituloDestaque: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  subtituloDestaque: {
    fontSize: 13,
    color: '#F3F3F3',
    marginTop: 2,
  },

  corpo: {
    backgroundColor: CORES.fundo,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -16,
    paddingHorizontal: 20,
    paddingTop: 16,
  },

  faixaMetricas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },

  etiquetaMetrica: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: '#E2E2E2',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 5,
  },

  textoEtiquetaMetrica: {
    fontSize: 12,
    fontWeight: '700',
    color: CORES.textoEscuro,
  },

  cartao: {
    backgroundColor: CORES.superficie,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E2E2',
    marginBottom: 16,
  },

  tituloSecao: {
    fontSize: 16,
    fontWeight: '800',
    color: CORES.azulMarinho,
    marginBottom: 6,
  },

  textoAjuda: {
    fontSize: 12,
    color: CORES.textoSuave,
    marginBottom: 12,
  },

  textoDescricao: {
    fontSize: 13.5,
    color: CORES.textoEscuro,
    lineHeight: 20,
  },

  linhaEndereco: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },

  textoEndereco: {
    fontSize: 12.5,
    fontWeight: '600',
    color: CORES.textoEscuro,
  },

  subRotulo: {
    fontSize: 13,
    fontWeight: '700',
    color: CORES.textoEscuro,
    marginTop: 10,
    marginBottom: 8,
  },

  linhaDias: {
    gap: 8,
    paddingBottom: 4,
  },

  cartaoDia: {
    width: 68,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
  },

  cartaoDiaAtivo: {
    backgroundColor: CORES.primaria,
    borderColor: CORES.primaria,
  },

  diaSemana: {
    fontSize: 11,
    fontWeight: '700',
    color: CORES.textoSuave,
  },

  dataDia: {
    fontSize: 13,
    fontWeight: '800',
    color: CORES.textoEscuro,
    marginTop: 2,
  },

  gradeHorarios: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  etiquetaHorario: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: '#FAFAFA',
  },

  etiquetaHorarioAtiva: {
    backgroundColor: CORES.primaria,
    borderColor: CORES.primaria,
  },

  textoHorario: {
    fontSize: 12.5,
    fontWeight: '700',
    color: CORES.textoEscuro,
  },

  textoAtivo: {
    color: CORES.azulMarinho,
  },

  linhaPessoas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: '#FAFAFA',
  },

  botaoPessoa: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: '#DCDCDC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  contagemPessoas: {
    fontSize: 13.5,
    fontWeight: '700',
    color: CORES.textoEscuro,
  },

  campoObservacao: {
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13,
    color: CORES.textoEscuro,
    backgroundColor: '#FAFAFA',
  },

  caixaResumo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF8E7',
    borderWidth: 1,
    borderColor: '#F2D28B',
    borderRadius: 8,
    padding: 10,
    marginTop: 14,
  },

  textoResumo: {
    fontSize: 12.5,
    fontWeight: '700',
    color: CORES.azulMarinho,
    flex: 1,
  },

  faixaConfirmada: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },

  textoConfirmada: {
    fontSize: 12,
    fontWeight: '700',
    color: CORES.sucesso,
    flex: 1,
  },

  botaoConfirmar: {
    backgroundColor: CORES.botaoEscuro,
    borderRadius: 10,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },

  textoBotaoConfirmar: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});