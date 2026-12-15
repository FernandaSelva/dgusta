
const express = require("express");
const conexao = require("../database");
const bcrypt = require("bcryptjs");
const autenticarToken = require("../middleware/autenticarToken");

const router = express.Router();

// Preferências de notificações do usuário autenticado.
// Essas rotas ficam antes de /:email para manter a organização dos endpoints.
router.get("/notificacoes/preferencia", autenticarToken, async (req, res) => {
    try {
        const email = req.usuario.email.toLowerCase();

        const resultado = await conexao.query(
            `SELECT ativo
             FROM preferencias_notificacao
             WHERE email = $1`,
            [email]
        );

        res.json({
            ativo: resultado.rowCount > 0
                ? resultado.rows[0].ativo
                : false
        });
    } catch (erro) {
        console.error("Erro ao consultar preferência de notificações:", erro);

        res.status(500).json({
            mensagem: "Não foi possível consultar suas preferências de notificações."
        });
    }
});

router.put("/notificacoes/preferencia", autenticarToken, async (req, res) => {
    try {
        const email = req.usuario.email.toLowerCase();
        const { ativo, expoPushToken } = req.body;

        if (typeof ativo !== "boolean") {
            return res.status(400).json({
                mensagem: "Informe se as notificações estão ativadas ou desativadas."
            });
        }

        const tokenValido =
            typeof expoPushToken === "string" && expoPushToken.trim()
                ? expoPushToken.trim()
                : null;

        const resultado = await conexao.query(
            `INSERT INTO preferencias_notificacao
                (email, ativo, expo_push_token, atualizado_em)
             VALUES ($1, $2, $3, NOW())
             ON CONFLICT (email)
             DO UPDATE SET
                ativo = EXCLUDED.ativo,
                expo_push_token = COALESCE(
                    EXCLUDED.expo_push_token,
                    preferencias_notificacao.expo_push_token
                ),
                atualizado_em = NOW()
             RETURNING email, ativo`,
            [email, ativo, tokenValido]
        );

        res.json({
            mensagem: ativo
                ? "Notificações ativadas."
                : "Notificações desativadas.",
            preferencia: resultado.rows[0]
        });
    } catch (erro) {
        console.error("Erro ao atualizar preferência de notificações:", erro);

        res.status(500).json({
            mensagem: "Não foi possível salvar sua preferência de notificações."
        });
    }
});

// Cadastrar usuário
router.post("/", async (req, res) => {
    try {
        const { email, senha, telefone, nome } = req.body;

        if (!email || !senha || !nome) {
            return res.status(400).json({
                mensagem: "Nome, e-mail e senha são obrigatórios."
            });
        }

        if (senha.length < 8) {
            return res.status(400).json({
                mensagem: "A senha deve ter pelo menos 8 caracteres."
            });
        }

        const emailFormatado = email.trim().toLowerCase();
        const senhaHash = await bcrypt.hash(senha, 12);

        const resultado = await conexao.query(
            `INSERT INTO usuario
            (email, senha, telefone, nome)
            VALUES ($1, $2, $3, $4)
            RETURNING email, telefone, nome`,
            [
                emailFormatado,
                senhaHash,
                telefone || null,
                nome.trim()
            ]
        );

        res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao cadastrar usuário:", erro);

        if (erro.code === "23505") {
            return res.status(409).json({
                mensagem: "Esse e-mail já está cadastrado."
            });
        }

        res.status(500).json({
            mensagem: "Erro ao cadastrar usuário."
        });
    }
});

// Consultar usuário pelo e-mail
router.get("/:email", async (req, res) => {
    try {
        const { email } = req.params;

        const resultado = await conexao.query(
            `SELECT email, nome, telefone
             FROM usuario
             WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        res.json({
            mensagem: "Usuário encontrado!",
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao consultar usuário:", erro);

        res.status(500).json({
            mensagem: "Erro ao consultar usuário."
        });
    }
});

// Atualizar usuário
router.put("/:email", autenticarToken, async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();

        if (email !== req.usuario.email.toLowerCase()) {
            return res.status(403).json({
                mensagem: "Você não pode alterar os dados de outro usuário."
            });
        }

        const { nome, telefone } = req.body;

        if (!nome || !nome.trim()) {
            return res.status(400).json({
                mensagem: "O nome é obrigatório."
            });
        }

        const resultado = await conexao.query(
            `UPDATE usuario
             SET nome = $1,
                 telefone = $2
             WHERE email = $3
             RETURNING email, nome, telefone`,
            [
                nome.trim(),
                telefone || null,
                email
            ]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        res.json({
            mensagem: "Usuário atualizado com sucesso!",
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao atualizar usuário:", erro);

        res.status(500).json({
            mensagem: "Erro ao atualizar usuário."
        });
    }
});

// Excluir usuário autenticado
router.delete("/:email", autenticarToken, async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();

        // Impedir que um usuário exclua a conta de outra pessoa.
        if (email !== req.usuario.email.toLowerCase()) {
            return res.status(403).json({
                mensagem: "Você não pode excluir a conta de outro usuário."
            });
        }

        const resultado = await conexao.query(
            `DELETE FROM usuario
             WHERE email = $1
             RETURNING email, nome, telefone`,
            [email]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        res.json({
            mensagem: "Usuário excluído com sucesso!",
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao excluir usuário:", erro);

        if (erro.code === "23503") {
            return res.status(409).json({
                mensagem: "Não é possível excluir: existem reservas vinculadas a esse usuário."
            });
        }

        res.status(500).json({
            mensagem: "Erro ao excluir usuário."
        });
    }
});
module.exports = router;
