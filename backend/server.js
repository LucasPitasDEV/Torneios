const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'torneio_data.json');

app.use(cors());
app.use(express.json());

// Middleware para validar Token do Admin em rotas POST, PUT, DELETE
const validarToken = (req, res, next) => {
    if (req.method !== 'GET') {
        const token = req.headers['x-admin-token'];
        if (token !== 'AdminTorneio123') {
            return res.status(403).json({ erro: 'Acesso negado. Token inválido.' });
        }
    }
    next();
};

app.use(validarToken);

// Função para ler o arquivo JSON
const lerDados = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            const initialData = {
                id: "torneio_1",
                nome: "Torneio de Tênis de Mesa",
                config: { tamanhoDoGrupo: 4, formatoGrupos: "MD3", formatoMataMata: "MD5" },
                fase: "inscricao",
                atletas: [],
                grupos: [],
                chavePrincipal: [],
                chaveSecundaria: [],
                logs: [{
                    timestamp: new Date().toISOString(),
                    tipo: 'criacao',
                    mensagem: 'Torneio inicializado no servidor.'
                }]
            };
            fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
            return initialData;
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Erro ao ler dados:", error);
        return null;
    }
};

// Função para salvar o arquivo JSON
const salvarDados = (dados) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2));
        return true;
    } catch (error) {
        console.error("Erro ao salvar dados:", error);
        return false;
    }
};

// GET: Retorna o estado atual do torneio
app.get('/api/torneio', (req, res) => {
    const dados = lerDados();
    if (dados) {
        res.json(dados);
    } else {
        res.status(500).json({ erro: 'Erro interno ao ler os dados do torneio.' });
    }
});

// POST: Atualiza o estado completo do torneio
app.post('/api/torneio', (req, res) => {
    const novosDados = req.body;
    if (salvarDados(novosDados)) {
        res.json({ sucesso: true, mensagem: 'Torneio atualizado com sucesso.' });
    } else {
        res.status(500).json({ erro: 'Erro interno ao salvar os dados.' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT} (0.0.0.0).`);
    console.log(`Token Administrativo para modificações: AdminTorneio123`);
});
