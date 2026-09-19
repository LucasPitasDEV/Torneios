const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'AdminTorneio123';
const DATA_FILE = path.join(__dirname, 'torneio_data.json');
const RULES_DIR = path.join(__dirname, 'rules');
const RULES_FILE = path.join(RULES_DIR, 'custom_rules.md');
const LOGS_DIR = path.join(__dirname, 'logs');
const LOGS_INDEX = path.join(LOGS_DIR, 'index.json');

const identidadePadrao = {
    nomeClube: 'Clube de Tênis de Mesa',
    slogan: 'Resultados em tempo real',
    logoUrl: '',
    bannerUrl: '',
    corPrimaria: '#0052cc',
    corSecundaria: '#00c853'
};

app.use(cors({
    origin: true,
    methods: ['GET','POST','PUT','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type','X-Admin-Token']
}));

app.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
});

// Log de todas as requisições para ajudar debug
app.use((req, res, next) => {
    console.log(`[REQ] ${req.method} ${req.url} from ${req.ip}`);
    next();
});
// O estado do torneio pode conter imagens de identidade em data URL.
app.use(express.json({ limit: '10mb' }));

// Middleware para validar Token do Admin em rotas POST, PUT, DELETE
const validarToken = (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'OPTIONS') {
        const token = req.headers['x-admin-token'];
        if (token !== ADMIN_TOKEN) {
            return res.status(403).json({ erro: 'Acesso negado. Token inválido.' });
        }
    }
    next();
};

app.use(validarToken);

// Garantir arquivo de regras existe
try {
    if (!fs.existsSync(RULES_DIR)) fs.mkdirSync(RULES_DIR);
    if (!fs.existsSync(RULES_FILE)) {
        fs.writeFileSync(RULES_FILE, '');
    }
} catch (err) {
    console.error('Erro ao preparar arquivo de regras:', err);
}

// Endpoint para obter/atualizar regras personalizadas (texto markdown)
app.get('/api/rules', (req, res) => {
    try {
        const content = fs.readFileSync(RULES_FILE, 'utf8');
        console.log(`[RULES] GET from ${req.ip}`);
        res.type('text/plain').send(content);
    } catch (err) {
        res.status(500).json({ erro: 'Erro ao ler regras.' });
    }
});

app.post('/api/rules', (req, res) => {
    try {
        const content = req.body && req.body.content ? req.body.content : '';
        console.log(`[RULES] POST from ${req.ip} headers=${JSON.stringify(req.headers)}`);
        fs.writeFileSync(RULES_FILE, content, 'utf8');
        console.log('[RULES] Saved rules file successfully.');
        res.json({ sucesso: true });
    } catch (err) {
        console.error('[RULES] Error saving rules:', err);
        res.status(500).json({ erro: 'Erro ao salvar regras.' });
    }
});

// Preflight explicit handler para /api/rules
app.options('/api/rules', (req, res) => {
    console.log('[RULES] OPTIONS preflight');
    res.sendStatus(200);
});

// Função para ler o arquivo JSON
const lerDados = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            const initialData = {
                identidade: { ...identidadePadrao },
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
        const dados = JSON.parse(data);
        if (!dados.identidade) dados.identidade = { ...identidadePadrao };
        return dados;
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

// Função para arquivar logs de um torneio finalizado
const arquivarLogs = (torneioId, torneioNome, logs) => {
    try {
        if (!fs.existsSync(LOGS_DIR)) fs.mkdirSync(LOGS_DIR);
        
        const data = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const timestamp = new Date().toISOString();
        const nomeArquivo = `${data}_${torneioNome.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
        const caminhoArquivo = path.join(LOGS_DIR, nomeArquivo);
        
        const registro = {
            id: torneioId,
            nome: torneioNome,
            dataCriacao: timestamp,
            logs: logs || []
        };
        
        fs.writeFileSync(caminhoArquivo, JSON.stringify(registro, null, 2));
        console.log(`[LOGS] Archived logs for ${torneioNome} to ${nomeArquivo}`);
        
        // Atualizar índice
        let indice = { arquivos: [] };
        if (fs.existsSync(LOGS_INDEX)) {
            try {
                indice = JSON.parse(fs.readFileSync(LOGS_INDEX, 'utf8'));
            } catch (e) {}
        }
        
        if (!indice.arquivos.includes(nomeArquivo)) {
            indice.arquivos.push(nomeArquivo);
            fs.writeFileSync(LOGS_INDEX, JSON.stringify(indice, null, 2));
        }
        
        return true;
    } catch (err) {
        console.error('[LOGS] Error archiving logs:', err);
        return false;
    }
};

// Endpoint para listar logs arquivados
app.get('/api/logs', (req, res) => {
    try {
        if (!fs.existsSync(LOGS_INDEX)) {
            return res.json({ arquivos: [] });
        }
        const indice = JSON.parse(fs.readFileSync(LOGS_INDEX, 'utf8'));
        res.json(indice);
    } catch (err) {
        console.error('[LOGS] Error reading logs index:', err);
        res.status(500).json({ erro: 'Erro ao ler índice de logs.' });
    }
});

// Endpoint para arquivar logs (chamado ao finalizar torneio)
app.post('/api/logs/archive', (req, res) => {
    try {
        const { torneioId, torneioNome, logs } = req.body;
        if (!torneioId || !torneioNome || !logs) {
            return res.status(400).json({ erro: 'Parâmetros inválidos.' });
        }
        const sucesso = arquivarLogs(torneioId, torneioNome, logs);
        if (sucesso) {
            res.json({ sucesso: true });
        } else {
            res.status(500).json({ erro: 'Erro ao arquivar logs.' });
        }
    } catch (err) {
        console.error('[LOGS] Error in /api/logs/archive:', err);
        res.status(500).json({ erro: 'Erro ao arquivar logs.' });
    }
});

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

app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ erro: 'Payload muito grande. Reduza o tamanho das imagens.' });
    }
    next(err);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT} (0.0.0.0).`);
    console.log(`Token Administrativo para modificações: ${ADMIN_TOKEN}`);
});
