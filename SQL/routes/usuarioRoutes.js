
const express = require("express");
const conexao = require("../database");
const bcrypt = require("bcryptjs");
const autenticarToken = require("../middleware/autenticarToken");

const router = express.Router();

// Cadastrar usuário
router.post("/", async (req, res) => {
    try {
        const { email, senha, telefone, nome } = req.body;

        // Verificar campos obrigatórios
        if (!email || !senha || !nome) {
            return res.status(400).json({
                mensagem: "Nome, e-mail e senha são obrigatórios."
            });
        }

        // Validar tamanho mínimo da senha
        if (senha.length < 8) {
            return res.status(400).json({
                mensagem: "A senha deve ter pelo menos 8 caracteres."
            });
        }

        // Preparar os dados
        const emailFormatado = email.trim().toLowerCase();

        // Gerar hash da senha
        const senhaHash = await bcrypt.hash(senha, 12);

        // Inserir usuário no Supabase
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

        // Verificar campo obrigatório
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



// Excluir usuário
router.delete("/:email", async (req, res) => {
    try {
        const email = req.params.email.trim().toLowerCase();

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
