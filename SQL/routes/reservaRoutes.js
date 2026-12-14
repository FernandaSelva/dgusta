

const express = require("express");
const conexao = require("../database");
const autenticarToken = require("../middleware/autenticarToken");

const router = express.Router();

// Todas as rotas de reservas exigem token válido
router.use(autenticarToken);


// GET - Listar somente as reservas do usuário conectado
router.get("/", async (req, res) => {
    try {
        const email = req.usuario.email;

        const resultado = await conexao.query(
            `SELECT
                id_reserva,
                email,
                cnpj,
                data_hora,
                qtd_pessoas,
                status
             FROM reserva
             WHERE email = $1
             ORDER BY data_hora`,
            [email]
        );

        res.json(resultado.rows);

    } catch (erro) {
        console.error("Erro ao buscar reservas:", erro);

        res.status(500).json({
            mensagem: "Erro ao buscar reservas."
        });
    }
});


// GET - Consultar uma reserva específica do usuário
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const email = req.usuario.email;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID da reserva inválido."
            });
        }

        const resultado = await conexao.query(
            `SELECT
                id_reserva,
                email,
                cnpj,
                data_hora,
                qtd_pessoas,
                status
             FROM reserva
             WHERE id_reserva = $1
             AND email = $2`,
            [id, email]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Reserva não encontrada."
            });
        }

        res.json(resultado.rows[0]);

    } catch (erro) {
        console.error("Erro ao consultar reserva:", erro);

        res.status(500).json({
            mensagem: "Erro ao consultar reserva."
        });
    }
});


// POST - Cadastrar reserva
router.post("/", async (req, res) => {
    try {
        const email = req.usuario.email;

        const {
            cnpj,
            data_hora,
            qtd_pessoas
        } = req.body;

        if (
            typeof cnpj !== "string" ||
            !cnpj.trim() ||
            typeof data_hora !== "string" ||
            !data_hora.trim() ||
            qtd_pessoas === undefined ||
            qtd_pessoas === null
        ) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos obrigatórios."
            });
        }

        const quantidade = Number(qtd_pessoas);

        if (!Number.isInteger(quantidade) || quantidade <= 0) {
            return res.status(400).json({
                mensagem: "A quantidade de pessoas deve ser um número inteiro positivo."
            });
        }

        if (Number.isNaN(Date.parse(data_hora))) {
            return res.status(400).json({
                mensagem: "Data ou horário inválido."
            });
        }

        const resultado = await conexao.query(
            `INSERT INTO reserva
            (email, cnpj, data_hora, qtd_pessoas, status)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                email,
                cnpj.trim(),
                data_hora,
                quantidade,
                "Pendente"
            ]
        );

        res.status(201).json({
            mensagem: "Reserva cadastrada com sucesso!",
            reserva: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao cadastrar reserva:", erro);

        if (erro.code === "23503") {
            return res.status(400).json({
                mensagem: "Restaurante não encontrado."
            });
        }

        res.status(500).json({
            mensagem: "Erro ao cadastrar reserva."
        });
    }
});


// PUT - Atualizar reserva do usuário conectado
router.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const email = req.usuario.email;
        const { status } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID da reserva inválido."
            });
        }

        if (typeof status !== "string" || !status.trim()) {
            return res.status(400).json({
                mensagem: "O status é obrigatório."
            });
        }

        const resultado = await conexao.query(
            `UPDATE reserva
             SET status = $1
             WHERE id_reserva = $2
             AND email = $3
             RETURNING id_reserva, email, cnpj, data_hora, qtd_pessoas, status`,
            [status.trim(), id, email]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Reserva não encontrada."
            });
        }

        res.json({
            mensagem: "Reserva atualizada com sucesso!",
            reserva: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao atualizar reserva:", erro);

        res.status(500).json({
            mensagem: "Erro ao atualizar reserva."
        });
    }
});


// DELETE - Excluir reserva do usuário conectado
router.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const email = req.usuario.email;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensagem: "ID da reserva inválido."
            });
        }

        const resultado = await conexao.query(
            `DELETE FROM reserva
             WHERE id_reserva = $1
             AND email = $2
             RETURNING id_reserva, email, cnpj, data_hora, qtd_pessoas, status`,
            [id, email]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Reserva não encontrada."
            });
        }

        res.json({
            mensagem: "Reserva excluída com sucesso!",
            reserva: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao excluir reserva:", erro);

        res.status(500).json({
            mensagem: "Erro ao excluir reserva."
        });
    }
});

module.exports = router;
