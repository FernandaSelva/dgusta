const mysql = require("mysql2/promise");
require("dotenv").config();
console.log("Host:", process.env.DB_HOST);
console.log("Usuário:", process.env.DB_USER);
console.log("Banco:", process.env.DB_NAME);
console.log("Porta:", process.env.DB_PORT);
console.log("Senha carregada:", Boolean(process.env.DB_PASSWORD));

const conexao = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true
});
module.exports = conexao;
