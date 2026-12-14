const conexao = require("../database");

const express = require("express");

const router = express.Router();


// Listar restaurantes cadastrados
router.get("/", async (req, res) => {
    try {
        const resultado = await conexao.query(
            `SELECT * FROM restaurante ORDER BY nome`
        );

        res.json(resultado.rows);

    } catch (erro) {
        console.error("Erro ao buscar restaurantes:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar restaurantes.",
            erro: erro.message
        });
    }
});



router.post("/", async (req, res) => {
    try {
        const {
            cnpj,
            nome,
            funcionamento,
            categoria,
            contato,
            prato
        } = req.body;

        // Verificar campos obrigatórios
        if (!cnpj || !nome) {
            return res.status(400).json({
                mensagem: "CNPJ e nome são obrigatórios."
            });
        }

        // Inserir restaurante no Supabase
        const resultado = await conexao.query(
            `INSERT INTO restaurante
            (cnpj, nome, funcionamento, categoria, contato, prato)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                cnpj,
                nome,
                funcionamento || null,
                categoria || null,
                contato || null,
                prato || null
            ]
        );

        res.status(201).json({
            mensagem: "Restaurante cadastrado com sucesso!",
            restaurante: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao cadastrar restaurante:", erro);

        if (erro.code === "23505") {
            return res.status(409).json({
                mensagem: "Esse CNPJ já está cadastrado."
            });
        }

        res.status(500).json({
            mensagem: "Erro ao cadastrar restaurante."
        });
    }
});


// Atualizar restaurante
router.put("/:cnpj", async (req, res) => {
    try {
        const { cnpj } = req.params;

        const {
            nome,
            funcionamento,
            categoria,
            contato,
            prato
        } = req.body;

        // Verificar campo obrigatório
        if (!nome) {
            return res.status(400).json({
                mensagem: "O nome do restaurante é obrigatório."
            });
        }

        const resultado = await conexao.query(
            `UPDATE restaurante
             SET nome = $1,
                 funcionamento = $2,
                 categoria = $3,
                 contato = $4,
                 prato = $5
             WHERE cnpj = $6
             RETURNING *`,
            [
                nome,
                funcionamento ?? null,
                categoria ?? null,
                contato ?? null,
                prato ?? null,
                cnpj
            ]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Restaurante não encontrado."
            });
        }

        res.json({
            mensagem: "Restaurante atualizado com sucesso!",
            restaurante: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao atualizar restaurante:", erro);

        res.status(500).json({
            mensagem: "Erro ao atualizar restaurante.",
            erro: erro.message
        });
    }
});


// Excluir restaurante
router.delete("/:cnpj", async (req, res) => {
    try {
        const { cnpj } = req.params;

        const resultado = await conexao.query(
            `DELETE FROM restaurante
             WHERE cnpj = $1
             RETURNING *`,
            [cnpj]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Restaurante não encontrado."
            });
        }

        res.json({
            mensagem: "Restaurante excluído com sucesso!",
            restaurante: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao excluir restaurante:", erro);

        if (erro.code === "23503") {
            return res.status(409).json({
                mensagem: "Não é possível excluir: existem reservas vinculadas a esse restaurante."
            });
        }

        res.status(500).json({
            mensagem: "Erro ao excluir restaurante.",
            erro: erro.message
        });
    }
});


module.exports = router;