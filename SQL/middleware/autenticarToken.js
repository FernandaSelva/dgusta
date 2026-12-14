
const jwt = require("jsonwebtoken");

// Verificar token de autenticação
function autenticarToken(req, res, next) {

    // Procurar o cabeçalho de autorização
    const autorizacao = req.headers.authorization;

    if (!autorizacao) {
        return res.status(401).json({
            mensagem: "Token não informado."
        });
    }

    // Conferir o formato Bearer
    const partes = autorizacao.match(/^Bearer\s+(\S+)$/i);

    if (!partes) {
        return res.status(401).json({
            mensagem: "Formato de token inválido."
        });
    }

    try {
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET não configurada.");

            return res.status(500).json({
                mensagem: "Configuração de autenticação indisponível."
            });
        }

        // Verificar se o token é válido
        const dados = jwt.verify(
            partes[1],
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        if (!dados.email) {
            return res.status(401).json({
                mensagem: "Token inválido."
            });
        }

        // Guardar a identificação do usuário na requisição
        req.usuario = {
            email: dados.email
        };

        // Permitir que a requisição continue
        next();

    } catch (erro) {
        if (erro.name === "TokenExpiredError") {
            return res.status(401).json({
                mensagem: "Token expirado. Faça login novamente."
            });
        }

        return res.status(401).json({
            mensagem: "Token inválido."
        });
    }
}

module.exports = autenticarToken;
