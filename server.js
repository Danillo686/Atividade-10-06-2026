//Importações

import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import cors from 'cors'; // 1. Importa o CORS
import pg from 'pg';

//Variáveis
const app = express();
const { Pool } = pg;
app.use(express.json());

//Conectar
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'atividade',
  password: 'senai',
  port: 5433, // Porta
});

//conexão
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('Conexão com o banco de dados estabelecida com sucesso!');
  }
});


//post /registrar

app.post('/registrar', async (request, response) => {
    const { nome, email, senha } = request.body;

    if (!nome || !email || !senha) {
        return response.status(400).json({error: 'Preencher todos os campos!'});
    }

    try {
        const senha_hash = await bcrypt.hash(senha, 10);
        const query = `INSERT INTO usuarios(nome, email, senha_hash) VALUES($1, $2, $3) RETURNING id, nome, email`;
        const result = await pool.query(query, [nome, email, senha_hash]);

        response.status(201).json(result.rows[0]);

    } catch (err) {
        console.error(err);
        response.status(500).json({error: 'Erro ao cadastrar usuário.'});
    }
});

app.get('/registrar', async (req, res) => {
    try{
        const result = await pool.query('SELECT nome, email, senha_hash FROM usuarios');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao listar usuarios.' });
    }
});

app.listen(3000, () => console.log("Servidor rodando na porta 3000"));

//Banco de dados
// CREATE TABLE IF NOT EXISTS usuarios (
//     id SERIAL PRIMARY KEY,
//     nome VARCHAR(100) NOT NULL,
//     email VARCHAR(191) UNIQUE NOT NULL,
//     senha_hash VARCHAR(255) NOT NULL,
//     criado_em TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
// );

// -- Índice para otimizar a busca por e-mail durante o login
// CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);


// app.use(cors()); // 2. Habilita o CORS para permitir requisições do React
// app.use(express.json());

// const JWT_SECRET = 'sua_chave_secreta_aqui';

// // Usuário simulado (Senha: '123456')
// const usuarioFake = {
//   email: 'admin@email.com',
//   senhaHash: '$2b$10$13T4x1mVb0ifV4p3AsfXpeJ5Lb9C2IFIqFHd3.lXI2Y50WEhsp53i' 
// };

// app.get('/home', (request, response) => {
//     return response.send("Bem-vindo à nossa API!");
// });


// app.post('/login', async (request, response) => {
//     const { email, senha } = request.body;

//     const hashGerado = await bcrypt.hash(senha, 10);
//     console.log(`Hash gerado para a senha "${senha}":`, hashGerado);

//     if (email !== usuarioFake.email) {
//         return response.status(401).json({ mensagem: ' Credenciais inválidas' });
//     }

//     // Compara a senha digitada com ela mesma criptografada na hora (apenas para testar se passa!)
//     const senhaValida = await bcrypt.compare(senha, usuarioFake.senhaHash);
    
//     if (!senhaValida) {
//         return response.status(401).json({ mensagem: ' Credenciais inválidas' });
//     }

//     const token = jwt.sign({ email: usuarioFake.email }, JWT_SECRET, { expiresIn: '1h' });
//     return response.json({ token });
// });