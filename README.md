# Sistema de Gerenciamento de Torneios de Tênis de Mesa

Este é um sistema completo (Full-Stack) projetado para gerenciar torneios locais de Tênis de Mesa. O sistema conta com um **Backend Node.js/Express** extremamente leve, baseado na gravação de um arquivo JSON local, e um **Frontend Angular 17** com um visual moderno e focado em mobile-first para o espectador e painel de controle poderoso para o administrador.

O sistema atende perfeitamente a torneios em rede local (Wi-Fi), com atualizações automáticas via Polling.

---

## 🚀 Arquitetura e Tecnologias

- **Backend:** Node.js, Express.js, CORS
  - Armazenamento: Arquivo local `torneio_data.json`
  - Autenticação Simples: `X-Admin-Token` no cabeçalho das requisições POST
- **Frontend:** Angular 17 (Standalone Components)
  - Estilização: CSS Vanilla Moderno (Dark Mode Esportivo)
  - Comunicação: HttpClient + RxJS (Polling a cada 5s)

---

## 🛠️ Instalação e Execução (Tutorial de Uso)

O projeto está dividido em duas pastas principais: `backend` e `frontend`. Como o foco é a execução em rede local, você precisará inicializar ambos em abas separadas do terminal.

### 1. Inicializando o Backend

O backend é responsável por salvar os dados no arquivo `torneio_data.json` e fornecer as informações aos celulares/painel do admin.

1. Abra um terminal e navegue até a pasta `backend`:
   ```bash
   cd c:\Users\Lucas\Documents\Projetos\Torneios\backend
   ```
2. Instale as dependências (se ainda não o fez):
   ```bash
   npm install
   ```
3. Inicie o servidor:
   ```bash
   npm start
   ```
   *O servidor rodará na porta `3000` em toda a rede local (`0.0.0.0`).*

### 2. Inicializando o Frontend

O frontend contém a interface visual (tanto Admin quanto Espectador).

1. Abra um NOVO terminal e navegue até a pasta `frontend`:
   ```bash
   cd c:\Users\Lucas\Documents\Projetos\Torneios\frontend
   ```
2. Inicie o servidor Angular permitindo acesso pela rede local:
   ```bash
   npm run start-mobile
   ```
   *(Esse comando executa `ng serve --host 0.0.0.0` — libera o acesso para celulares no Wi-Fi)*

### 3. Acessando a Aplicação

Para acessar a aplicação, você e os atletas precisarão do endereço de IP do seu computador na rede Wi-Fi (ex: `192.168.1.15`).

- **Visão do Espectador (Atletas e Público):**  
  Acessem no celular: `http://SEU_IP:4200/espectador`  
  *Ex: `http://192.168.1.15:4200/espectador`*

- **Painel do Administrador (Organizador):**  
  Acesse no seu computador: `http://localhost:4200/admin-secreto`

---

## 📖 Regras de Negócio Implementadas

1. **Inscrição:** O Admin insere o nome dos atletas na fase de inscrição.
2. **Geração de Grupos:** Ao iniciar, o sistema embaralha (Fisher-Yates) e distribui uniformemente os atletas baseados no tamanho do grupo (3 a 5).
3. **Escala de Árbitros:** O sistema calcula dinamicamente quem será o árbitro de cada jogo do grupo, priorizando jogadores livres e que menos apitaram.
4. **Desempate:** A classificação do grupo é calculada em tempo real com base em:
   - Número de vitórias
   - Confronto direto (somente empate entre 2 jogadores)
   - Saldo de sets
   - Razão de sets
5. **Mata-Mata (A e B) com BYEs:** Os 2 primeiros avançam para a Chave Principal (A). Os demais vão para a Chave Secundária (B). O chaveamento calcula a potência de 2 mais próxima e gera automaticamente os `BYEs` (folgas).
6. **Súmulas:** Na tela do Admin, há um botão para imprimir as súmulas no formato papel, organizadas por grupo.

---

## 🎓 Tutorial Passo a Passo de Uso da Ferramenta (Guia do Organizador)

Este guia prático foi desenhado para conduzir você, organizador do torneio, desde a abertura do sistema até a entrega dos troféus e arquivamento dos resultados.

### Passo 1: Inicialização Rápida (Atalho com Elevação de Admin)
Em vez de abrir terminais manualmente, utilize a automação criada para o seu conforto:
1. Dê dois cliques no arquivo `INICIAR_TORNEIO.vbs` localizado na pasta raiz do projeto.
2. O Windows abrirá uma janela de confirmação pedindo permissão de Administrador — clique em **"Sim"** (necessário para liberar o Firewall e permitir o acesso pelo celular).
3. O sistema iniciará automaticamente o servidor Backend e o Frontend (configurado para Wi-Fi).
4. O terminal exibirá um quadro em destaque mostrando o seu **IP Local** (ex: `http://192.168.1.15:4200/espectador`). Compartilhe este link com os atletas e espectadores para acessarem do celular.
5. O navegador do seu computador abrirá automaticamente no Painel do Administrador (`/admin-secreto`).

### Passo 2: Criando e Gerenciando Categorias
No topo do Painel Admin, você verá as abas de categorias:
- O sistema já vem com uma categoria padrão inicial.
- Para criar novas categorias (ex: *Série A*, *Série B*, *Feminino*, *Iniciantes*), clique no botão cinza escuro **"+ Nova Categoria"**.
- Você pode alternar entre as categorias a qualquer momento clicando nas abas. Cada categoria possui seu próprio fluxo, atletas e chaveamentos independentes.

### Passo 3: Fase de Inscrições & Configurações
Com a categoria selecionada na fase inicial de Inscrição:
1. **Adicionar Atletas:** Digite o nome do atleta no campo de texto e clique em "Adicionar" (ou pressione Enter). A lista de inscritos será atualizada na tela.
2. **Configurações do Torneio:** No painel lateral direito, ajuste as regras da competição:
   - *Tamanho dos Grupos:* Escolha entre 3, 4 ou 5 atletas por grupo.
   - *Formato dos Grupos:* Defina se os jogos serão em Melhor de 3 (MD3) ou Melhor de 5 (MD5).
   - *Formato do Mata-Mata:* Defina se as eliminatórias serão em MD3 ou MD5.
3. Quando todos estiverem cadastrados, clique no botão verde **"Iniciar Fase de Grupos"**. O sistema fará o sorteio inteligente (Fisher-Yates) e dividirá os atletas nos grupos.

### Passo 4: Fase de Grupos & Impressão de Súmulas
Agora que os grupos foram gerados:
1. **Impressão de Súmulas de Papel:** No canto superior direito, clique em **"Imprimir Súmulas"**. O sistema ocultará automaticamente os botões e cabeçalhos do site (`no-print`), gerando uma página limpa e pronta para a impressora com os jogos de cada mesa e os nomes dos árbitros escalados.
2. **Registro de Placares:** Conforme os jogos terminam nas mesas, insira as parciais dos sets (ex: 11x8, 11x9) e clique em **"Confirmar"**.
3. **Comemoração e Tabela Automática:** Ao confirmar, um Modal Premium de Comemoração aparecerá na tela celebrando o vencedor. Ao mesmo tempo, a tabela de classificação do grupo e os critérios oficiais de desempate (ITTF/USATT) são recalculados instantaneamente em tempo real.
4. **Conclusão:** Assim que o último placar do último grupo for registrado, um grande banner azul flutuante surgirá no fim da página parabenizando a conclusão da fase e oferecendo o botão **"🚀 Avançar para o Mata-Mata (Gerar Chaves)"**.

### Passo 5: Fase de Mata-Mata & Pódio em Tempo Real
Ao entrar no Mata-Mata, o sistema divide automaticamente os atletas em **Chave Principal (Série A)** (1º e 2º colocados de cada grupo) e **Chave Secundária (Série B)** (3º, 4º e 5º colocados), calculando os BYEs (folgas automáticas) se necessário.
1. **Placar Simplificado:** No mata-mata, o preenchimento é direto por sets ganhos (ex: `3 x 0`, `3 x 1`, `3 x 2`). Insira os sets e clique em **"Confirmar Resultado"**.
2. **Avanço de Rodadas:** Conforme os jogos da rodada (ex: Quartas de Final) terminam, role até o fim da respectiva chave e clique em **"🚀 Avançar Rodada"** para gerar as Semifinais.
3. **Finais e Trava de Segurança:** Quando chegar na fase final, o sistema gerará a *Final Ouro* e a *Disputa de 3º Lugar*. Ao confirmar os vencedores dessas partidas, o sistema ativa uma trava de segurança que bloqueia o avanço de novas rodadas e gera o Pódio Oficial de Campeões.
4. **Experiência do Espectador:** Durante todo o processo, os celulares dos espectadores recebem os modais de comemoração de vitória em tempo real e exibem os pódios dourado e prateado no topo da tela.

### Passo 6: Auditoria, Histórico e Encerramento
1. **Sub-aba de Auditoria:** No topo do Painel Admin, alterne da aba *Gerenciamento* para a aba *Auditoria & Logs*. Lá você pode acompanhar o histórico de todas as ações e relatórios.
2. **Download de Relatórios (.CSV):** Você pode baixar o log de auditoria individual de qualquer categoria ou clicar no botão master **"📥 Baixar Logs Geral"** para obter um relatório mestre de todos os torneios da história do sistema.
3. **Encerramento e Arquivamento:** Na aba de Gerenciamento do Mata-Mata, após o pódio ser formado, clique no botão vermelho **"Encerrar Torneio e Salvar no Histórico"**. O campeonato atual será arquivado na aba *Histórico* do banco de dados (acessível para consulta e download de logs a qualquer momento) e a tela principal será limpa, pronta para você iniciar um novo torneio do zero!

---

Divirta-se gerenciando o seu torneio com o máximo de profissionalismo e tecnologia! 🏓🏆🚀

---

## 👨‍💻 Desenvolvedor & Proprietário

| | |
|---|---|
| **Nome** | Lucas Pitas Baptista |
| **Cargo** | Engenheiro de Software & Desenvolvedor Fullstack |
| **GitHub** | [@LucasPitasDEV](https://github.com/LucasPitasDEV) |
| **LinkedIn** | [lucaspitas](https://www.linkedin.com/in/lucaspitas) |
| **E-mail** | pitas.contato@gmail.com |

## ⚖️ Licença e Restrições de Uso

Este sistema é de **propriedade exclusiva de Lucas Pitas Baptista**.

- ❌ É **proibido** redistribuir, vender ou comercializar este sistema sem autorização expressa e por escrito do desenvolvedor.
- ❌ É **proibido** remover ou alterar qualquer crédito de autoria presente no sistema.
- ✅ É **permitido** utilizar o sistema para organizar torneios internos próprios.
- ✅ É **permitido** compartilhar o link de acesso com atletas e espectadores durante eventos.

Para licenciamento comercial ou personalizações, entre em contato: **pitas.contato@gmail.com**
