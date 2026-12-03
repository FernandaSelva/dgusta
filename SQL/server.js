const restauranteRoutes = require("./routes/restauranteRoutes");
const express = require("express");
const conexao = require("./database");

const app = express();

app.use(express.json());
app.use("/restaurantes", restauranteRoutes);

app.get("/", (req, res) => {
    res.send("API do Degusta funcionando!");
});

app.get("/teste-banco", async (req, res) => {
    try {
        const [resultado] = await conexao.query("SELECT 1");

        res.json({
            mensagem: "Conexão com MySQL funcionando!",
            resultado
        });

   } catch (erro) {
    console.error("Erro ao conectar:", erro);

    res.status(500).json({
        mensagem: "Não foi possível conectar ao banco.",
        erro: erro.message
    });
}
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});