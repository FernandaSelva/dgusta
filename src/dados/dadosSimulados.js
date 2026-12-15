export const LISTA_FAVORITOS = [
  {
    id: 'fav-1',
    tipo: 'restaurante',
    titulo: 'COSTELA BARBECUE',
    avaliacao: '4.8',
    localizacao: 'BOTAFOGO-RJ',
    distancia: '3.9 Km',
    categoria: 'Grill',
    faixaPreco: '$$$',
    horarioFuncionamento: '12:00 - 23:30',
    descricao:
      'Especialidade em costela assada lentamente na brasa por 12 horas, acompanhada de guarnições artesanais e cortes selecionados.',
    imagem: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80',
  },
  {
    id: 'fav-2',
    tipo: 'restaurante',
    titulo: 'TERRA BRASILIS',
    avaliacao: '4.2',
    localizacao: 'URCA-RJ',
    distancia: '8.3 Km',
    categoria: 'Tradicional',
    faixaPreco: '$$',
    horarioFuncionamento: '11:30 - 22:00',
    descricao:
      'Vista panorâmica e culinária brasileira contemporânea com ingredientes frescos, frutos do mar e pratos clássicos.',
    imagem: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
  },
  {
    id: 'fav-3',
    tipo: 'restaurante',
    titulo: 'MOCELIN',
    avaliacao: '4.7',
    localizacao: 'BARRA-RJ',
    distancia: '10.0 Km',
    categoria: 'Grill',
    faixaPreco: '$$$',
    horarioFuncionamento: '12:00 - 23:00',
    descricao:
      'Ambiente amplo e acolhedor com carnes nobres, buffet completo e atendimento focado em experiências em família.',
    imagem: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  },
];

export const LISTA_PRATOS = [
  {
    id: 'prato-1',
    tipo: 'prato',
    nome: 'Lasanha à Bolonhesa',
    restaurante: 'AGUZZO',
    localizacao: 'Leblon - RJ',
    avaliacao: '4.7',
    distancia: '5km',
    preco: 'R$ 68,00',
    tempoPreparo: '25-35 min',
    descricao:
      'Massa fresca artesanal em camadas com ragu de carne cozido lentamente, molho bechamel cremoso e gratinado de parmesão.',
    imagem: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=600&q=80',
  },
  {
    id: 'prato-2',
    tipo: 'prato',
    nome: 'Fettuccine ao molho Alfredo',
    restaurante: 'Famiglia',
    localizacao: 'Botafogo - RJ',
    avaliacao: '4.9',
    distancia: '2.5km',
    preco: 'R$ 74,00',
    tempoPreparo: '20-30 min',
    descricao:
      'Fettuccine ao dente envolvido em molho Alfredo clássico feito na hora com manteiga, queijo parmesão curado e toque de pimenta.',
    imagem: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=600&q=80',
  },
  {
    id: 'prato-3',
    tipo: 'prato',
    nome: 'Picanha',
    restaurante: 'Mocelin',
    localizacao: 'Barra da Tijuca - RJ',
    avaliacao: '4.8',
    distancia: '10km',
    preco: 'R$ 118,00',
    tempoPreparo: '30-40 min',
    descricao:
      'Corte nobre grelhado no ponto escolhido, servido com purê cremoso, legumes salteados na manteiga e ervas frescas.',
    imagem: 'https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?w=600&q=80',
  },
  {
    id: 'prato-4',
    tipo: 'prato',
    nome: 'Spaghetti ao molho de Camarões',
    restaurante: 'Spoleto',
    localizacao: 'Centro - RJ',
    avaliacao: '4.5',
    distancia: '15km',
    preco: 'R$ 62,00',
    tempoPreparo: '20-25 min',
    descricao:
      'Espaguete preparado com camarões selecionados, molho de tomate rústico, alho dourado e salsinha fresca.',
    imagem: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&q=80',
  },
];

export const CATEGORIAS = ['Casual', 'Grill', 'Tradicional', 'Chinês', 'Café'];

export const LISTA_RESTAURANTES = [
  {
  id: 'rest-teste',
  tipo: 'restaurante',
  cnpj: '12345678000190',
  nome: 'Restaurante Teste',
  avaliacao: '4.8',
  categoria: 'Brasileira',
  localizacao: 'Rio de Janeiro - RJ',
  distancia: '2 Km',
  faixaPreco: '$$',
  horarioFuncionamento: 'Todos os dias',
  descricao: 'Estabelecimento temporário para testar as reservas do D’gusta.',
  imagem: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
},
  {
    id: 'rest-1',
    tipo: 'restaurante',
    nome: 'Adega Santiago',
    avaliacao: '4.8',
    categoria: 'Casual',
    localizacao: 'Ipanema - RJ',
    distancia: '4.2 Km',
    faixaPreco: '$$$',
    horarioFuncionamento: '12:00 - 00:00',
    descricao:
      'Adega sofisticada e descontraída com carta de vinhos variada, petiscos autorais e pratos mediterrâneos.',
    imagem: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80',
  },
  {
    id: 'rest-2',
    tipo: 'restaurante',
    nome: 'Bella Vista',
    avaliacao: '4.9',
    categoria: 'Tradicional',
    localizacao: 'Santa Teresa - RJ',
    distancia: '6.8 Km',
    faixaPreco: '$$$',
    horarioFuncionamento: '11:30 - 23:00',
    descricao:
      'Salão iluminado com vista privilegiada, receitas tradicionais e menu degustação pensado para ocasiões especiais.',
    imagem: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
  },
  {
    id: 'rest-3',
    tipo: 'restaurante',
    nome: 'Aguzzo Cucina Italiana',
    avaliacao: '4.7',
    categoria: 'Casual',
    localizacao: 'Leblon - RJ',
    distancia: '5.0 Km',
    faixaPreco: '$$',
    horarioFuncionamento: '12:00 - 23:30',
    descricao:
      'Cantina italiana clássica com massas frescas, molhos artesanais e clima intimista no coração do bairro.',
    imagem: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80',
  },
];

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const MESES = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

export const DIAS_DISPONIVEIS = Array.from({ length: 5 }, (_, index) => {
  const data = new Date();
  data.setHours(12, 0, 0, 0);
  data.setDate(data.getDate() + index + 1);

  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return {
    id: `d${index + 1}`,
    diaSemana: DIAS_SEMANA[data.getDay()],
    data: `${dia} ${MESES[data.getMonth()]}`,
    dataISO: `${ano}-${mes}-${dia}`
  };
});

export const HORARIOS_DISPONIVEIS = [
  '12:00',
  '12:30',
  '13:30',
  '19:00',
  '20:00',
  '21:00',
];
