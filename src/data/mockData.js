export const FAVORITES_DATA = [
  {
    id: 'fav-1',
    type: 'restaurant',
    title: 'COSTELA BARBECUE',
    rating: '4.8',
    location: 'BOTAFOGO-RJ',
    distance: '3.9 Km',
    category: 'Grill',
    priceRange: '$$$',
    hours: '12:00 - 23:30',
    description:
      'Especialidade em costela assada lentamente na brasa por 12 horas, acompanhada de guarnições artesanais e cortes selecionados.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80',
  },
  {
    id: 'fav-2',
    type: 'restaurant',
    title: 'TERRA BRASILIS',
    rating: '4.2',
    location: 'URCA-RJ',
    distance: '8.3 Km',
    category: 'Tradicional',
    priceRange: '$$',
    hours: '11:30 - 22:00',
    description:
      'Vista panorâmica e culinária brasileira contemporânea com ingredientes frescos, frutos do mar e pratos clássicos.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
  },
  {
    id: 'fav-3',
    type: 'restaurant',
    title: 'MOCELIN',
    rating: '4.7',
    location: 'BARRA-RJ',
    distance: '10.0 Km',
    category: 'Grill',
    priceRange: '$$$',
    hours: '12:00 - 23:00',
    description:
      'Ambiente amplo e acolhedor com carnes nobres, buffet completo e atendimento focado em experiências em família.',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  },
];

export const DISHES_DATA = [
  {
    id: 'dish-1',
    type: 'dish',
    name: 'Lasanha à Bolonhesa',
    restaurant: 'AGUZZO',
    location: 'Leblon - RJ',
    rating: '4.7',
    distance: '5km',
    price: 'R$ 68,00',
    prepTime: '25-35 min',
    description:
      'Massa fresca artesanal em camadas com ragu de carne cozido lentamente, molho bechamel cremoso e gratinado de parmesão.',
    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=600&q=80',
  },
  {
    id: 'dish-2',
    type: 'dish',
    name: 'Fettuccine ao molho Alfredo',
    restaurant: 'Famiglia',
    location: 'Botafogo - RJ',
    rating: '4.9',
    distance: '2.5km',
    price: 'R$ 74,00',
    prepTime: '20-30 min',
    description:
      'Fettuccine ao dente envolvido em molho Alfredo clássico feito na hora com manteiga, queijo parmesão curado e toque de pimenta.',
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=600&q=80',
  },
  {
    id: 'dish-3',
    type: 'dish',
    name: 'Picanha',
    restaurant: 'Mocelin',
    location: 'Barra da Tijuca - RJ',
    rating: '4.8',
    distance: '10km',
    price: 'R$ 118,00',
    prepTime: '30-40 min',
    description:
      'Corte nobre grelhado no ponto escolhido, servido com purê cremoso, legumes salteados na manteiga e ervas frescas.',
    image: 'https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?w=600&q=80',
  },
  {
    id: 'dish-4',
    type: 'dish',
    name: 'Spaghetti ao molho de Camarões',
    restaurant: 'Spoleto',
    location: 'Centro - RJ',
    rating: '4.5',
    distance: '15km',
    price: 'R$ 62,00',
    prepTime: '20-25 min',
    description:
      'Espaguete preparado com camarões selecionados, molho de tomate rústico, alho dourado e salsinha fresca.',
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&q=80',
  },
];

export const CATEGORIES = ['Casual', 'Grill', 'Tradicional', 'Chinês', 'Café'];

export const RESTAURANTS_DATA = [
  {
    id: 'rest-1',
    type: 'restaurant',
    name: 'Adega Santiago',
    rating: '4.8',
    category: 'Casual',
    location: 'Ipanema - RJ',
    distance: '4.2 Km',
    priceRange: '$$$',
    hours: '12:00 - 00:00',
    description:
      'Adega sofisticada e descontraída com carta de vinhos variada, petiscos autorais e pratos mediterrâneos.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80',
  },
  {
    id: 'rest-2',
    type: 'restaurant',
    name: 'Bella Vista',
    rating: '4.9',
    category: 'Tradicional',
    location: 'Santa Teresa - RJ',
    distance: '6.8 Km',
    priceRange: '$$$',
    hours: '11:30 - 23:00',
    description:
      'Salão iluminado com vista privilegiada, receitas tradicionais e menu degustação pensado para ocasiões especiais.',
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80',
  },
  {
    id: 'rest-3',
    type: 'restaurant',
    name: 'Aguzzo Cucina Italiana',
    rating: '4.7',
    category: 'Casual',
    location: 'Leblon - RJ',
    distance: '5.0 Km',
    priceRange: '$$',
    hours: '12:00 - 23:30',
    description:
      'Cantina italiana clássica com massas frescas, molhos artesanais e clima intimista no coração do bairro.',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80',
  },
];

export const AVAILABLE_DAYS = [
  { id: 'd1', label: 'Qua', date: '09 Dez' },
  { id: 'd2', label: 'Qui', date: '10 Dez' },
  { id: 'd3', label: 'Sex', date: '11 Dez' },
  { id: 'd4', label: 'Sáb', date: '12 Dez' },
  { id: 'd5', label: 'Dom', date: '13 Dez' },
];

export const AVAILABLE_TIMES = [
  '12:00',
  '12:30',
  '13:30',
  '19:00',
  '20:00',
  '21:00',
];
