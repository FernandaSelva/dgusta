
const express = require("express");
const conexao = require("../database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Fazer login
router.post("/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        // Verificar campos obrigatórios
        if (
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).json({
                mensagem: "E-mail e senha são obrigatórios."
            });
        }

        // Verificar se a chave JWT está configurada
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET não configurada.");

            return res.status(500).json({
                mensagem: "Configuração de autenticação indisponível."
            });
        }

        const emailFormatado = email.trim().toLowerCase();

        // Procurar usuário no banco
        const resultado = await conexao.query(
            `SELECT email, senha, nome, telefone
             FROM usuario
             WHERE email = $1`,
            [emailFormatado]
        );

        const usuario = resultado.rows[0];

        // Verificar se o usuário existe
        if (!usuario) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        // Comparar a senha digitada com o hash salvo
        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        // Gerar token JWT
        const token = jwt.sign(
            {
                email: usuario.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1h",
                algorithm: "HS256"
            }
        );

        // Retornar os dados sem a senha
        res.json({
            mensagem: "Login realizado com sucesso!",
            token,
            tipo: "Bearer",
            usuario: {
                email: usuario.email,
                nome: usuario.nome,
                telefone: usuario.telefone
            }
        });

    } catch (erro) {
        console.error("Erro ao realizar login:", erro);

        res.status(500).json({
            mensagem: "Erro interno ao realizar login."
        });
    }
});

module.exports = router;
