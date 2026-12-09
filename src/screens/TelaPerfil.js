import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CabecalhoAutenticacao from '../componentes/CabecalhoAutenticacao';
import { CORES } from '../tema/cores';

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

  const lidarSalvar = () => {
    if (!nome.trim() || !email.trim()) {
      Alert.alert('Atenção', 'Nome e e-mail não podem ficar vazios.');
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
    Alert.alert('Sucesso', 'Seus dados foram atualizados.');
  };

  return (
    <View style={estilos.raiz}>
      <CabecalhoAutenticacao aoVoltar={aoFechar} />

      <ScrollView
        style={estilos.corpo}
        contentContainerStyle={estilos.conteudoCorpo}
        showsVerticalScrollIndicator={false}
      >
        <View style={estilos.secaoAvatar}>
          <View style={estilos.circuloAvatar}>
            <Ionicons name="person" size={44} color={CORES.azulMarinho} />
          </View>
          <Text style={estilos.nomeUsuario}>{usuario?.nome}</Text>
          <Text style={estilos.emailUsuario}>{usuario?.email}</Text>
          <Text style={estilos.seloMembro}>
            Membro desde {usuario?.membroDesde || 'Dezembro de 2026'}
          </Text>
        </View>

        <View style={estilos.linhaEstatisticas}>
          <View style={estilos.caixaEstatistica}>
            <Text style={estilos.numeroEstatistica}>3</Text>
            <Text style={estilos.rotuloEstatistica}>Favoritos</Text>
          </View>
          <View style={estilos.divisorEstatistica} />
          <View style={estilos.caixaEstatistica}>
            <Text style={estilos.numeroEstatistica}>{reservas.length}</Text>
            <Text style={estilos.rotuloEstatistica}>Reservas</Text>
          </View>
          <View style={estilos.divisorEstatistica} />
          <View style={estilos.caixaEstatistica}>
            <Text style={estilos.numeroEstatistica}>4</Text>
            <Text style={estilos.rotuloEstatistica}>Pratos Salvos</Text>
          </View>
        </View>

        {reservas.length > 0 && (
          <View style={estilos.cartao}>
            <Text style={[estilos.tituloCartao, { marginBottom: 10 }]}>
              Minhas Reservas
            </Text>
            {reservas.map((reserva) => (
              <View key={reserva.id} style={estilos.itemReserva}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.tituloReserva}>{reserva.tituloAlvo}</Text>
                  <Text style={estilos.detalheReserva}>
                    {reserva.diaSemana} ({reserva.data}) às {reserva.horario} •{' '}
                    {reserva.quantidadePessoas}{' '}
                    {reserva.quantidadePessoas === 1 ? 'pessoa' : 'pessoas'}
                  </Text>
                </View>
                <View style={estilos.etiquetaReserva}>
                  <Text style={estilos.textoEtiquetaReserva}>Confirmada</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={estilos.cartao}>
          <View style={estilos.cabecalhoCartao}>
            <Text style={estilos.tituloCartao}>Dados Pessoais</Text>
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

          <Text style={estilos.rotulo}>Nome completo</Text>
          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={nome}
              onChangeText={setNome}
              placeholder="Seu nome"
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons name="person-outline" size={18} color={CORES.textoSuave} />
              <Text style={estilos.valorInfo}>{usuario?.nome}</Text>
            </View>
          )}

          <Text style={estilos.rotulo}>E-mail</Text>
          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons name="mail-outline" size={18} color={CORES.textoSuave} />
              <Text style={estilos.valorInfo}>{usuario?.email}</Text>
            </View>
          )}

          <Text style={estilos.rotulo}>Telefone</Text>
          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons name="call-outline" size={18} color={CORES.textoSuave} />
              <Text style={estilos.valorInfo}>
                {usuario?.telefone || 'Não informado'}
              </Text>
            </View>
          )}

          <Text style={estilos.rotulo}>Cidade / Região</Text>
          {estaEditando ? (
            <TextInput
              style={estilos.campoTexto}
              value={cidade}
              onChangeText={setCidade}
            />
          ) : (
            <View style={estilos.linhaInfo}>
              <Ionicons name="location-outline" size={18} color={CORES.textoSuave} />
              <Text style={estilos.valorInfo}>
                {usuario?.cidade || 'Não informada'}
              </Text>
            </View>
          )}

          {estaEditando && (
            <TouchableOpacity style={estilos.botaoSalvar} onPress={lidarSalvar}>
              <Text style={estilos.textoBotaoSalvar}>Salvar Alterações</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={estilos.cartao}>
          <Text style={[estilos.tituloCartao, { marginBottom: 12 }]}>Preferências</Text>

          <View style={estilos.linhaInterruptor}>
            <View style={estilos.grupoRotuloInterruptor}>
              <Ionicons name="notifications-outline" size={20} color={CORES.textoEscuro} />
              <Text style={estilos.textoInterruptor}>
                Notificações de promoções e pratos
              </Text>
            </View>
            <Switch
              value={notificacoesAtivas}
              onValueChange={setNotificacoesAtivas}
              trackColor={{ false: '#D0D0D0', true: CORES.primaria }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <TouchableOpacity style={estilos.botaoSair} onPress={aoSair}>
          <Ionicons name="log-out-outline" size={20} color={CORES.erro} />
          <Text style={estilos.textoBotaoSair}>Sair da conta</Text>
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
  itemReserva: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  tituloReserva: {
    fontSize: 13,
    fontWeight: '700',
    color: CORES.textoEscuro,
  },
  detalheReserva: {
    fontSize: 11.5,
    color: CORES.textoSuave,
    marginTop: 2,
  },
  etiquetaReserva: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  textoEtiquetaReserva: {
    fontSize: 11,
    fontWeight: '700',
    color: CORES.sucesso,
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
