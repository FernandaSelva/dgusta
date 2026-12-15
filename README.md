# D'gusta 🍽️

Aplicativo mobile desenvolvido como projeto acadêmico para explorar restaurantes e pratos, consultar informações, salvar favoritos e planejar reservas.

O escopo entregue é o aplicativo voltado aos usuários. A proposta de uma aplicação separada para os estabelecimentos não faz parte desta versão.

## Funcionalidades

- Cadastro, login e autenticação de usuários.
- Catálogo de restaurantes e pratos, com navegação por categorias e telas de detalhes.
- Solicitação de reservas com data, horário e quantidade de pessoas.
- Consulta e cancelamento de reservas vinculadas à conta autenticada.
- Favoritos de restaurantes e pratos, salvos no banco de dados.
- Tela inicial que apresenta os restaurantes realmente favoritados pelo usuário.
- Perfil com consulta e edição de informações da conta.
- Assistente gastronômica com IA, integrada à API da Groq.
- Exibição de mapa com MapLibre GL JS em uma WebView.

> **Observações sobre a demonstração:** parte do catálogo utiliza dados fictícios. As distâncias e coordenadas exibidas são demonstrativas; o aplicativo ainda não utiliza GPS para calcular a localização atual do usuário. A configuração de notificações e o teste de notificações locais não equivalem a um sistema completo de notificações push remotas.

## Tecnologias utilizadas

### Aplicativo (front-end)
- React Native
- Expo SDK 58
- JavaScript
- Axios
- React Native WebView
- MapLibre GL JS e estilo de mapa OpenFreeMap

![Home Deslogado](design_telas/home_deslogado.png)
![Tela de Login](design_telas/login.png)
![Tela de Pratos](design_telas/pratos.png)
![Tela de Restaurantes](design_telas/restaurantes.png)

### API (back-end)
- Node.js
- Express
- JSON Web Token (JWT)
- bcryptjs
- Axios / requisições HTTP

### Dados e serviços
- PostgreSQL hospedado no Supabase
- Groq API — modelo `openai/gpt-oss-120b`
- Render — hospedagem da API
- EAS Build — geração do APK Android

  ![Modelo Conceitual e Logico](SQL/dgusta.drawio.png)

## Arquitetura

O aplicativo não acessa o banco de dados diretamente. O fluxo principal é:

```text
Aplicativo React Native / Expo
            |
       API REST (Axios)
            |
     Node.js + Express
        /          \
       /            \
Supabase           Groq API
PostgreSQL         Assistente IA
```

A API valida as requisições e protege as rotas privadas com JWT. As senhas são armazenadas em hash. A chave da Groq e as credenciais do banco ficam em variáveis de ambiente no servidor.

## Organização do repositório

```text
Dgusta/
├── assets/                 # Imagens e recursos do aplicativo
├── components/             # Componentes compartilhados
├── design_telas/           # Referências de design das telas
├── src/
│   ├── componentes/        # Componentes reutilizáveis
│   ├── dados/              # Dados de demonstração e catálogos
│   ├── screens/            # Telas do aplicativo
│   ├── servicos/           # Comunicação com a API
│   └── tema/               # Cores e estilos do projeto
├── SQL/
│   ├── middleware/         # Autenticação e validações
│   ├── routes/             # Rotas da API
│   ├── database.js         # Conexão com PostgreSQL
│   └── server.js           # Inicialização do servidor
├── App.js
├── app.json
├── eas.json
└── package.json
```

## Como executar o aplicativo

1. Instale o [Node.js](https://nodejs.org/) e o [Expo Go](https://expo.dev/go) no celular.
2. Clone o repositório e entre na pasta do projeto.
3. Instale as dependências do aplicativo:

   ```bash
   npm install
   ```

4. Inicie o Expo:

   ```bash
   npx expo start --go --tunnel
   ```

5. Leia o QR Code com o Expo Go.

O cliente da API está configurado para utilizar o serviço hospedado em:

`https://dgusta-api.onrender.com`

## Executar o back-end localmente

1. Entre na pasta `SQL`:

   ```bash
   cd SQL
   npm install
   ```

2. Crie o arquivo `SQL/.env` com as variáveis de ambiente necessárias:

   ```env
   DB_HOST=
   DB_PORT=5432
   DB_USER=
   DB_PASSWORD=
   DB_NAME=
   JWT_SECRET=
   JWT_EXPIRES_IN=1h
   GROQ_API_KEY=
   ```

3. Inicie o servidor:

   ```bash
   npm run dev
   ```

A API local utiliza a porta `3000` por padrão. Para testar o aplicativo com uma API local, ajuste a `baseURL` em `src/servicos/api.js` para o endereço acessível pelo celular ou emulador.

**Importante:** nunca envie o arquivo `.env`, senhas, tokens ou chaves privadas para o GitHub.

## Gerar APK Android

O projeto utiliza EAS Build. Para gerar uma versão de teste no formato APK:

```bash
npx eas-cli@latest build --platform android --profile preview
```

O arquivo gerado pode ser instalado em um dispositivo Android para testes. O projeto não deve ser considerado publicado na Google Play Store.

## Equipe

- Evelyn
- Fernanda
- Thierry
- Thársos

---

```Status: Projeto em Andamento```
