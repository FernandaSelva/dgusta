const express = require("express");
const conexao = require("../database");
const autenticarToken = require("../middleware/autenticarToken");

const router = express.Router();

// Todas as rotas exigem autenticação
router.use(autenticarToken);

// GET - Listar favoritos do cliente
router.get("/", async (req, res) => {
    try {
        const email = req.usuario.email;

        const resultado = await conexao.query(
            `SELECT item_id, tipo, criado_em
             FROM favorito
             WHERE email = $1
             ORDER BY criado_em DESC`,
            [email]
        );

        res.json(resultado.rows);

    } catch (erro) {
        console.error("Erro ao buscar favoritos:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar favoritos."
        });
    }
});

// POST - Adicionar favorito
router.post("/", async (req, res) => {
    try {
        const email = req.usuario.email;
        const { item_id, tipo } = req.body;

        if (!item_id || !tipo) {
            return res.status(400).json({
                mensagem: "Informe o item e o tipo de favorito."
            });
        }

        if (!["restaurante", "prato"].includes(tipo)) {
            return res.status(400).json({
                mensagem: "Tipo de favorito inválido."
            });
        }

        const resultado = await conexao.query(
            `INSERT INTO favorito (email, item_id, tipo)
             VALUES ($1, $2, $3)
             ON CONFLICT (email, item_id, tipo) DO NOTHING
             RETURNING item_id, tipo, criado_em`,
            [email, String(item_id), tipo]
        );

        if (resultado.rowCount === 0) {
            return res.status(200).json({
                mensagem: "Este item já está nos favoritos."
            });
        }

        res.status(201).json({
            mensagem: "Favorito adicionado com sucesso!",
            favorito: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao adicionar favorito:", erro);

        res.status(500).json({
            mensagem: "Erro ao adicionar favorito."
        });
    }
});

// DELETE - Remover favorito
router.delete("/:tipo/:item_id", async (req, res) => {
    try {
        const email = req.usuario.email;
        const { tipo, item_id } = req.params;

        if (!["restaurante", "prato"].includes(tipo)) {
            return res.status(400).json({
                mensagem: "Tipo de favorito inválido."
            });
        }

        const resultado = await conexao.query(
            `DELETE FROM favorito
             WHERE email = $1
             AND tipo = $2
             AND item_id = $3
             RETURNING item_id, tipo`,
            [email, tipo, item_id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Favorito não encontrado."
            });
        }

        res.json({
            mensagem: "Favorito removido com sucesso!",
            favorito: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao remover favorito:", erro);

        res.status(500).json({
            mensagem: "Erro ao remover favorito."
        });
    }
});

module.exports = router;