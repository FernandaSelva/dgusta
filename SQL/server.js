const cors = require("cors");

const express = require("express");
const conexao = require("./database");
const restauranteRoutes = require("./routes/restauranteRoutes");
const usuarioRoutes = require("./routes/usuarioRoutes");
const reservaRoutes = require("./routes/reservaRoutes");
const authRoutes = require("./routes/authRoutes");
const autenticarToken = require("./middleware/autenticarToken");
const favoritoRoutes = require("./routes/favoritoRoutes");
const iaRoutes = require('./routes/iaRoutes');

const app = express();

app.use(express.json());



// Rota inicial
app.get("/", (req, res) => {
    res.send("API do Degusta funcionando!");
});

// Teste de conexão com Supabase
app.get("/teste-banco", async (req, res) => {
    try {
        const resultado = await conexao.query(
            "SELECT NOW() AS horario"
        );

        res.json({
            mensagem: "Conexão com Supabase funcionando!",
            resultado: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao conectar:", erro);

        res.status(500).json({
            mensagem: "Não foi possível conectar ao Supabase.",
            erro: erro.message
        });
    }
});


// Testar se as tabelas existem no Supabase
app.get("/teste-tabelas", async (req, res) => {
    try {
        const resultado = await conexao.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_name IN ('restaurante', 'usuario', 'reserva')
            ORDER BY table_name;
        `);

        const esperadas = ["restaurante", "usuario", "reserva"];

        const encontradas = resultado.rows.map(
            tabela => tabela.table_name
        );

        const faltando = esperadas.filter(
            tabela => !encontradas.includes(tabela)
        );

        res.json({
            mensagem: faltando.length === 0
                ? "Todas as tabelas foram encontradas!"
                : "Algumas tabelas não foram encontradas.",
            tabelasEncontradas: encontradas,
            tabelasFaltando: faltando
        });

    } catch (erro) {
        console.error("Erro ao consultar tabelas:", erro);

        res.status(500).json({
            mensagem: "Erro ao consultar as tabelas.",
            erro: erro.message
        });
    }
});

// Rota temporária para testar a autenticação
app.get("/teste-protegido", autenticarToken, (req, res) => {
    res.json({
        mensagem: "Acesso autorizado!",
        usuario: req.usuario
    });
});

// Rotas de restaurantes
app.use("/restaurantes", restauranteRoutes);
app.use("/usuarios", usuarioRoutes);
app.use("/reservas", reservaRoutes);
app.use("/auth", authRoutes);
app.use("/favoritos", favoritoRoutes);
app.use('/ia', iaRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
