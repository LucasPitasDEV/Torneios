import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, timer } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { Torneio, Grupo, Jogo, Atleta, LinhaClassificacao, BancoDeDados, IdentidadeClube } from '../models/torneio.models';

@Injectable({
  providedIn: 'root'
})
export class TorneioService {
  readonly identidadePadrao: IdentidadeClube = {
    nomeClube: 'Clube de Tênis de Mesa',
    slogan: 'Resultados em tempo real',
    logoUrl: '',
    bannerUrl: '',
    corPrimaria: '#0052cc',
    corSecundaria: '#00c853'
  };

  private get apiUrl(): string {
    const host = window.location.hostname || 'localhost';
    return `http://${host}:3000/api/torneio`;
  }
  
  private get rulesUrl(): string {
    const host = window.location.hostname || 'localhost';
    return `http://${host}:3000/api/rules`;
  }
  
  public dbSubject = new BehaviorSubject<BancoDeDados | null>(null);
  public db$ = this.dbSubject.asObservable();
  
  public categoriaAtivaId: string | null = null;
  public torneio$ = new BehaviorSubject<Torneio | null>(null);

  constructor(private http: HttpClient) {}

  carregarTorneio(): void {
    this.http.get<BancoDeDados>(this.apiUrl).subscribe({
      next: (dados) => {
        let db = this.normalizarDb(dados);
        // Migração de formato antigo para novo
        if (!db.categorias) {
            const torneioAntigo = dados as any;
            db = {
                categorias: [
                    {
                        ...torneioAntigo,
                        nome: 'Série A/B'
                    }
                ],
                historico: torneioAntigo.historico || []
            };
            delete (db.categorias[0] as any).historico;
        }

        this.dbSubject.next(db);
        
        if (!this.categoriaAtivaId && db.categorias.length > 0) {
            this.selecionarCategoria(db.categorias[0].id);
        } else {
            this.atualizarTorneioSubject(db);
        }
      },
      error: () => {
        // Inicializa BD vazio com Categorias Padrão
        const db: BancoDeDados = {
            categorias: [
                this.criarNovaCategoriaObj('Série A/B'),
                this.criarNovaCategoriaObj('Série C/D')
            ],
            historico: []
        };
        this.salvarDb(db);
      }
    });
  }

  iniciarPolling(intervaloMs: number): Observable<BancoDeDados> {
    return timer(0, intervaloMs).pipe(
      switchMap(() => this.http.get<BancoDeDados>(this.apiUrl)),
      tap(dados => {
        let db = this.normalizarDb(dados);
        if (!db.categorias) {
            const torneioAntigo = dados as any;
            db = { categorias: [{...torneioAntigo, nome: 'Série A/B'}], historico: torneioAntigo.historico || [] };
            delete (db.categorias[0] as any).historico;
        }

        this.dbSubject.next(db);
        if (!this.categoriaAtivaId && db.categorias && db.categorias.length > 0) {
            this.selecionarCategoria(db.categorias[0].id);
        } else {
            this.atualizarTorneioSubject(db);
        }
      })
    );
  }

  private normalizarDb(dados: BancoDeDados): BancoDeDados {
    return {
      ...dados,
      identidade: { ...this.identidadePadrao, ...dados.identidade }
    };
  }

  get identidade(): IdentidadeClube {
    return this.dbSubject.value?.identidade || this.identidadePadrao;
  }

  salvarIdentidade(identidade: IdentidadeClube): void {
    const db = this.dbSubject.value;
    if (!db) return;
    db.identidade = { ...this.identidadePadrao, ...identidade };
    this.salvarDb(db);
  }

  selecionarCategoria(id: string): void {
      this.categoriaAtivaId = id;
      this.atualizarTorneioSubject(this.dbSubject.value);
  }

  private atualizarTorneioSubject(db: BancoDeDados | null): void {
      if (!db || !this.categoriaAtivaId) {
          this.torneio$.next(null);
          return;
      }
      const cat = db.categorias.find(c => c.id === this.categoriaAtivaId) || db.categorias[0];
      this.torneio$.next(cat);
  }

  criarCategoria(nome: string): void {
      const db = this.dbSubject.value;
      if (!db) return;
      const nova = this.criarNovaCategoriaObj(nome);
      db.categorias.push(nova);
      this.selecionarCategoria(nova.id);
      this.salvarDb(db);
  }

  private criarNovaCategoriaObj(nome: string): Torneio {
      return {
          id: this.gerarId(),
          nome,
          config: { tamanhoDoGrupo: 4, formatoGrupos: 'MD3', formatoMataMata: 'MD5' },
          fase: 'inscricao',
          atletas: [],
          grupos: [],
          chavePrincipal: [],
          chaveSecundaria: [],
          logs: [{timestamp: new Date().toISOString(), tipo: 'criacao', mensagem: `Categoria ${nome} criada.`}]
      };
  }

  salvarDb(db: BancoDeDados): void {
    const headers = { 'X-Admin-Token': 'AdminTorneio123' };
    this.http.post<BancoDeDados>(this.apiUrl, db, { headers }).subscribe({
      next: () => {
        this.dbSubject.next(db);
        this.atualizarTorneioSubject(db);
      },
      error: (err) => {
        const mensagem = err?.error?.erro || 'Não foi possível salvar as alterações.';
        console.error('Erro ao salvar o torneio:', err);
        alert(mensagem);
      }
    });
  }

  getRules(): Observable<string> {
    return this.http.get(this.rulesUrl, { responseType: 'text' });
  }

  saveRules(content: string): Observable<any> {
    const headers = { 'X-Admin-Token': 'AdminTorneio123' };
    return this.http.post(this.rulesUrl, { content }, { headers });
  }

  archiveLogs(torneioId: string, torneioNome: string, logs: any[]): Observable<any> {
    const headers = { 'X-Admin-Token': 'AdminTorneio123' };
    return this.http.post(`${this.apiUrl.replace('/api/torneio', '')}/logs/archive`, { torneioId, torneioNome, logs }, { headers });
  }

  getCategoriaAtiva(): Torneio | null {
      const db = this.dbSubject.value;
      if (!db || !this.categoriaAtivaId) return null;
      return db.categorias.find(c => c.id === this.categoriaAtivaId) || null;
  }

  adicionarLog(cat: Torneio, tipo: 'criacao' | 'placar' | 'fase' | 'importacao' | 'erro', mensagem: string): void {
    cat.logs.unshift({
      timestamp: new Date().toISOString(),
      tipo,
      mensagem
    });
  }

  adicionarAtleta(nome: string): void {
    const db = this.dbSubject.value;
    const cat = this.getCategoriaAtiva();
    if (!db || !cat) return;
    
    cat.atletas.push({ id: this.gerarId(), nome });
    this.adicionarLog(cat, 'criacao', `Atleta ${nome} inscrito.`);
    this.salvarDb(db);
  }

  importarAtletas(nomes: string[]): void {
    const db = this.dbSubject.value;
    const cat = this.getCategoriaAtiva();
    if (!db || !cat) return;
    
    const validos = nomes.map(n => n.trim()).filter(n => n.length > 0);
    if (validos.length === 0) return;

    validos.forEach(nome => cat.atletas.push({ id: this.gerarId(), nome }));
    this.adicionarLog(cat, 'importacao', `${validos.length} atletas importados em lote.`);
    this.salvarDb(db);
  }
  
  removerAtleta(id: string): void {
      const db = this.dbSubject.value;
      const cat = this.getCategoriaAtiva();
      if (!db || !cat) return;
      cat.atletas = cat.atletas.filter(a => a.id !== id);
      this.salvarDb(db);
  }

  gerarFaseGrupos(tamanhoGrupo: number, formato: 'MD3' | 'MD5'): void {
    const db = this.dbSubject.value;
    const cat = this.getCategoriaAtiva();
    if (!db || !cat) return;

    cat.config.formatoGrupos = formato;
    
    let atletasEmbaralhados = [...cat.atletas];
    for (let i = atletasEmbaralhados.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [atletasEmbaralhados[i], atletasEmbaralhados[j]] = [atletasEmbaralhados[j], atletasEmbaralhados[i]];
    }

    const numGrupos = Math.ceil(atletasEmbaralhados.length / tamanhoGrupo);
    cat.grupos = [];

    for (let i = 0; i < numGrupos; i++) {
        cat.grupos.push({
            id: this.gerarId(),
            nome: `Grupo ${String.fromCharCode(65 + i)}`,
            atletasIds: [],
            jogos: []
        });
    }

    // Distribuição
    atletasEmbaralhados.forEach((atleta, index) => {
        const grupoIndex = index % numGrupos;
        if (!cat.grupos[grupoIndex].atletasIds) cat.grupos[grupoIndex].atletasIds = [];
        cat.grupos[grupoIndex].atletasIds.push(atleta.id);
    });

    // Gerar jogos todos-contra-todos
    cat.grupos.forEach(grupo => {
        const ids = grupo.atletasIds || [];
        const contadorArbitragem: {[id: string]: number} = {};
        cat.atletas.forEach(a => contadorArbitragem[a.id] = 0);

        for (let i = 0; i < ids.length; i++) {
            for (let j = i + 1; j < ids.length; j++) {
                let arbitroLivreId = ids.find(id => id !== ids[i] && id !== ids[j]);
                if (!arbitroLivreId) {
                    arbitroLivreId = cat.atletas.find(a => a.id !== ids[i] && a.id !== ids[j])?.id;
                }
                if (arbitroLivreId) {
                    const candidatos = ids.filter(id => id !== ids[i] && id !== ids[j]);
                    if (candidatos.length > 0) {
                        arbitroLivreId = candidatos.reduce((a, b) => contadorArbitragem[a] < contadorArbitragem[b] ? a : b);
                    }
                    contadorArbitragem[arbitroLivreId]++;
                }

                grupo.jogos.push({
                    id: this.gerarId(),
                    fase: 'grupos',
                    atleta1Id: ids[i],
                    atleta2Id: ids[j],
                    arbitroId: arbitroLivreId,
                    setAtleta1: 0,
                    setAtleta2: 0,
                    encerrado: false
                });
            }
        }
    });

    cat.fase = 'grupos';
    this.adicionarLog(cat, 'fase', `Fase de Grupos iniciada com formato ${formato}.`);
    this.salvarDb(db);
  }

  registrarPlacar(jogoId: string, s1: number, s2: number, parciais: {p1: number, p2: number}[], grupoId?: string): void {
    const db = this.dbSubject.value;
    const cat = this.getCategoriaAtiva();
    if (!db || !cat) return;

    let jogoEncontrado: Jogo | undefined;

    if (grupoId) {
        const g = cat.grupos.find(x => x.id === grupoId);
        if (g) jogoEncontrado = g.jogos.find(x => x.id === jogoId);
    } else {
        jogoEncontrado = cat.chavePrincipal.find(x => x.id === jogoId);
        if (!jogoEncontrado) jogoEncontrado = cat.chaveSecundaria.find(x => x.id === jogoId);
    }

    if (jogoEncontrado) {
        jogoEncontrado.setAtleta1 = s1;
        jogoEncontrado.setAtleta2 = s2;
        jogoEncontrado.parciais = parciais;
        
        let pt1 = 0, pt2 = 0;
        parciais.forEach(p => { pt1 += p.p1; pt2 += p.p2; });
        jogoEncontrado.pontosTotaisA1 = pt1;
        jogoEncontrado.pontosTotaisA2 = pt2;

        jogoEncontrado.encerrado = true;
        jogoEncontrado.vencedorId = s1 > s2 ? jogoEncontrado.atleta1Id : jogoEncontrado.atleta2Id;

        const a1Nome = this.getAtletaNome(jogoEncontrado.atleta1Id);
        const a2Nome = this.getAtletaNome(jogoEncontrado.atleta2Id);
        const vNome = this.getAtletaNome(jogoEncontrado.vencedorId);
        
        this.adicionarLog(cat, 'placar', `Placar registrado: ${s1}x${s2}. Vencedor: ${vNome}.`);
        this.salvarDb(db);
    }
  }

  gerarMataMata(): void {
      const db = this.dbSubject.value;
      const cat = this.getCategoriaAtiva();
      if (!db || !cat) return;

      const classificadosA: string[] = [];
      const classificadosB: string[] = [];

      cat.grupos.forEach(grupo => {
          const classificacao = this.calcularClassificacaoGrupo(grupo, cat);
          if (classificacao.length > 0) classificadosA.push(classificacao[0].atletaId);
          if (classificacao.length > 1) classificadosA.push(classificacao[1].atletaId);
          
          for (let i = 2; i < classificacao.length; i++) {
              classificadosB.push(classificacao[i].atletaId);
          }
      });

      cat.chavePrincipal = this.montarChaveMataMata(classificadosA, 'matamata_principal');
      cat.chaveSecundaria = this.montarChaveMataMata(classificadosB, 'matamata_secundario');

      cat.fase = 'matamata';
      this.adicionarLog(cat, 'fase', `Fase de Mata-Mata gerada. Ouro: ${classificadosA.length} atletas. Prata: ${classificadosB.length} atletas.`);
      this.salvarDb(db);
  }

  private montarChaveMataMata(atletasIds: string[], faseNome: 'matamata_principal' | 'matamata_secundario'): Jogo[] {
      if (atletasIds.length === 0) return [];

      let potencia = 2;
      while (potencia < atletasIds.length) { potencia *= 2; }
      
      const numByes = potencia - atletasIds.length;
      let participantes = [...atletasIds];
      
      for (let i = 0; i < numByes; i++) {
          participantes.push('BYE');
      }

      for (let i = participantes.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [participantes[i], participantes[j]] = [participantes[j], participantes[i]];
      }

      const chave: Jogo[] = [];
      for (let i = 0; i < participantes.length; i += 2) {
          const a1 = participantes[i];
          const a2 = participantes[i+1];
          
          let encerrado = false;
          let vencedorId = undefined;
          let s1 = 0;
          let s2 = 0;

          if (a1 === 'BYE' && a2 !== 'BYE') { encerrado = true; vencedorId = a2; s2 = 1; }
          else if (a2 === 'BYE' && a1 !== 'BYE') { encerrado = true; vencedorId = a1; s1 = 1; }
          else if (a1 === 'BYE' && a2 === 'BYE') { encerrado = true; vencedorId = 'BYE'; }

          chave.push({
              id: this.gerarId(),
              fase: faseNome,
              atleta1Id: a1,
              atleta2Id: a2,
              setAtleta1: s1,
              setAtleta2: s2,
              encerrado,
              vencedorId,
              isFinal: participantes.length === 2
          });
      }
      return chave;
  }

  gerarProximaRodadaMataMata(tipo: 'principal' | 'secundaria'): void {
    const db = this.dbSubject.value;
    const cat = this.getCategoriaAtiva();
    if (!db || !cat) return;

    const chave = tipo === 'principal' ? cat.chavePrincipal : cat.chaveSecundaria;
    if (chave.some(j => j.isFinal)) return;
    
    const ultimosJogos = [];
    for (let i = 0; i < chave.length; i++) {
        const jogo = chave[i];
        if (!jogo.encerrado) return; 
        const vencedor = jogo.vencedorId;
        const jogouDeNovo = chave.slice(i + 1).some(j => j.atleta1Id === vencedor || j.atleta2Id === vencedor);
        if (!jogouDeNovo) ultimosJogos.push(jogo);
    }

    if (ultimosJogos.length <= 1) return;

    const novaRodada: Jogo[] = [];

    if (ultimosJogos.length === 2) {
        // Gera Disputa de 3º e Final
        const j1 = ultimosJogos[0];
        const j2 = ultimosJogos[1];
        
        const v1 = j1.vencedorId!;
        const v2 = j2.vencedorId!;
        const p1 = j1.vencedorId === j1.atleta1Id ? j1.atleta2Id : j1.atleta1Id;
        const p2 = j2.vencedorId === j2.atleta1Id ? j2.atleta2Id : j2.atleta1Id;
        
        let enc_3 = false, v_3 = undefined, s1_3 = 0, s2_3 = 0;
        if (p1 === 'BYE' && p2 !== 'BYE') { enc_3 = true; v_3 = p2; s2_3 = 1; }
        else if (p2 === 'BYE' && p1 !== 'BYE') { enc_3 = true; v_3 = p1; s1_3 = 1; }
        else if (p1 === 'BYE' && p2 === 'BYE') { enc_3 = true; v_3 = 'BYE'; s1_3 = 1; }
        
        novaRodada.push({
            id: this.gerarId(), fase: j1.fase,
            atleta1Id: p1, atleta2Id: p2, setAtleta1: s1_3, setAtleta2: s2_3,
            encerrado: enc_3, vencedorId: v_3, isTerceiroLugar: true
        });
        
        let enc_f = false, v_f = undefined, s1_f = 0, s2_f = 0;
        if (v1 === 'BYE' && v2 !== 'BYE') { enc_f = true; v_f = v2; s2_f = 1; }
        else if (v2 === 'BYE' && v1 !== 'BYE') { enc_f = true; v_f = v1; s1_f = 1; }
        else if (v1 === 'BYE' && v2 === 'BYE') { enc_f = true; v_f = 'BYE'; s1_f = 1; }

        novaRodada.push({
            id: this.gerarId(), fase: j1.fase,
            atleta1Id: v1, atleta2Id: v2, setAtleta1: s1_f, setAtleta2: s2_f,
            encerrado: enc_f, vencedorId: v_f, isFinal: true
        });

    } else {
        for (let i = 0; i < ultimosJogos.length; i += 2) {
            const j1 = ultimosJogos[i];
            const j2 = ultimosJogos[i + 1];
            
            const a1 = j1.vencedorId!;
            const a2 = j2 ? j2.vencedorId! : 'BYE';
            
            let encerrado = false;
            let vencedorId = undefined;
            let set1 = 0;
            let set2 = 0;

            if (a1 === 'BYE' && a2 !== 'BYE') { encerrado = true; vencedorId = a2; set2 = 1; }
            else if (a2 === 'BYE' && a1 !== 'BYE') { encerrado = true; vencedorId = a1; set1 = 1; }
            else if (a1 === 'BYE' && a2 === 'BYE') { encerrado = true; vencedorId = 'BYE'; set1 = 1; }

            novaRodada.push({
                id: this.gerarId(),
                fase: j1.fase,
                atleta1Id: a1,
                atleta2Id: a2,
                setAtleta1: set1,
                setAtleta2: set2,
                encerrado,
                vencedorId
            });
        }
    }

    chave.push(...novaRodada);
    this.adicionarLog(cat, 'fase', `Nova rodada gerada para a Chave ${tipo === 'principal' ? 'A' : 'B'}.`);
    this.salvarDb(db);
  }

  getPodio(chave: Jogo[], atletas: Atleta[]): { ouro?: Atleta, prata?: Atleta, bronze?: Atleta } | null {
      if (chave.length === 0) return null;
      
      const jogoFinal = chave.find(j => j.isFinal);
      const jogoTerceiro = chave.find(j => j.isTerceiroLugar);

      if (!jogoFinal) {
          // Fallback para chave de apenas 1 jogo sem isFinal preenchido
          if (chave.length === 1 && chave[0].encerrado) {
              const f = chave[0];
              const ouroId = f.vencedorId;
              const prataId = f.vencedorId === f.atleta1Id ? f.atleta2Id : f.atleta1Id;
              return {
                  ouro: atletas.find(a => a.id === ouroId) || {id: 'BYE', nome: '(BYE) Folga'},
                  prata: atletas.find(a => a.id === prataId) || {id: 'BYE', nome: '(BYE) Folga'}
              };
          }
          return null;
      }

      if (!jogoFinal.encerrado) return null;
      if (jogoTerceiro && !jogoTerceiro.encerrado) return null;

      const ouroId = jogoFinal.vencedorId;
      const prataId = jogoFinal.vencedorId === jogoFinal.atleta1Id ? jogoFinal.atleta2Id : jogoFinal.atleta1Id;
      const bronzeId = jogoTerceiro ? jogoTerceiro.vencedorId : undefined;

      return {
          ouro: atletas.find(a => a.id === ouroId) || {id: 'BYE', nome: '(BYE) Folga'},
          prata: atletas.find(a => a.id === prataId) || {id: 'BYE', nome: '(BYE) Folga'},
          bronze: bronzeId ? (atletas.find(a => a.id === bronzeId) || {id: 'BYE', nome: '(BYE) Folga'}) : undefined
      };
  }

  encerrarTorneio(): void {
    const db = this.dbSubject.value;
    const cat = this.getCategoriaAtiva();
    if (!db || !cat) return;

    const podioPrin = this.getPodio(cat.chavePrincipal, cat.atletas);
    const podioSec = this.getPodio(cat.chaveSecundaria, cat.atletas);

    const copiaHistorico: Torneio = JSON.parse(JSON.stringify(cat));
    copiaHistorico.fase = 'finalizado';
    copiaHistorico.dataTermino = new Date().toISOString();
    
    if (podioPrin) {
        copiaHistorico.ouroPrincipalId = podioPrin.ouro?.id;
        copiaHistorico.ouroPrincipalNome = podioPrin.ouro?.nome;
        copiaHistorico.prataPrincipalId = podioPrin.prata?.id;
        copiaHistorico.prataPrincipalNome = podioPrin.prata?.nome;
        copiaHistorico.bronzePrincipalId = podioPrin.bronze?.id;
        copiaHistorico.bronzePrincipalNome = podioPrin.bronze?.nome;
    }

    if (podioSec) {
        copiaHistorico.ouroSecundarioId = podioSec.ouro?.id;
        copiaHistorico.ouroSecundarioNome = podioSec.ouro?.nome;
        copiaHistorico.prataSecundarioId = podioSec.prata?.id;
        copiaHistorico.prataSecundarioNome = podioSec.prata?.nome;
        copiaHistorico.bronzeSecundarioId = podioSec.bronze?.id;
        copiaHistorico.bronzeSecundarioNome = podioSec.bronze?.nome;
    }

    db.historico.push(copiaHistorico);

    // Arquivar logs antes de resetar
    const logsParaArquivar = JSON.parse(JSON.stringify(cat.logs || []));
    this.archiveLogs(cat.id, cat.nome, logsParaArquivar).subscribe({
      next: () => console.log(`Logs de ${cat.nome} arquivados com sucesso.`),
      error: (err) => console.error(`Erro ao arquivar logs de ${cat.nome}:`, err)
    });

    // Resetar apenas a categoria ativa
    cat.fase = 'inscricao';
    cat.atletas = [];
    cat.grupos = [];
    cat.chavePrincipal = [];
    cat.chaveSecundaria = [];
    cat.logs = [{timestamp: new Date().toISOString(), tipo: 'criacao', mensagem: `Categoria ${cat.nome} recomeçada.`}];
    
    delete cat.ouroPrincipalId; delete cat.ouroPrincipalNome;
    delete cat.prataPrincipalId; delete cat.prataPrincipalNome;
    delete cat.bronzePrincipalId; delete cat.bronzePrincipalNome;
    delete cat.ouroSecundarioId; delete cat.ouroSecundarioNome;
    delete cat.prataSecundarioId; delete cat.prataSecundarioNome;
    delete cat.bronzeSecundarioId; delete cat.bronzeSecundarioNome;
    delete cat.dataTermino;

    this.salvarDb(db);
  }

  private gerarId(): string {
    return Math.random().toString(36).substring(2, 9);
  }

  getAtletaNome(id: string): string {
    if (id === 'BYE') return '(BYE) Folga';
    const cat = this.getCategoriaAtiva();
    if (!cat) return 'Desconhecido';
    const atleta = cat.atletas.find(a => a.id === id);
    return atleta ? atleta.nome : 'Desconhecido';
  }

  calcularClassificacaoGrupo(grupo: Grupo, cat: Torneio): LinhaClassificacao[] {
    const linhasMap = new Map<string, LinhaClassificacao>();

    grupo.atletasIds?.forEach(id => {
      linhasMap.set(id, {
        atletaId: id,
        nomeAtleta: this.getAtletaNome(id),
        vitorias: 0, derrotas: 0, setsGanhos: 0, setsPerdidos: 0, saldoSets: 0, pontos: 0,
        confrontoDiretoVitorias: {}, razaoSets: 0, pontosFeitos: 0, pontosSofridos: 0, saldoPontos: 0, posicao: 0
      });
    });

    grupo.jogos.forEach(jogo => {
      if (jogo.encerrado && jogo.vencedorId) {
        const l1 = linhasMap.get(jogo.atleta1Id);
        const l2 = linhasMap.get(jogo.atleta2Id);
        
        if (l1 && l2) {
            l1.setsGanhos += jogo.setAtleta1;
            l1.setsPerdidos += jogo.setAtleta2;
            l1.pontosFeitos += (jogo.pontosTotaisA1 || 0);
            l1.pontosSofridos += (jogo.pontosTotaisA2 || 0);

            l2.setsGanhos += jogo.setAtleta2;
            l2.setsPerdidos += jogo.setAtleta1;
            l2.pontosFeitos += (jogo.pontosTotaisA2 || 0);
            l2.pontosSofridos += (jogo.pontosTotaisA1 || 0);

            if (jogo.vencedorId === jogo.atleta1Id) {
              l1.vitorias++; l2.derrotas++;
              l1.confrontoDiretoVitorias[jogo.atleta2Id] = true;
            } else {
              l2.vitorias++; l1.derrotas++;
              l2.confrontoDiretoVitorias[jogo.atleta1Id] = true;
            }
        }
      }
    });

    const linhas = Array.from(linhasMap.values());
    linhas.forEach(l => {
        l.saldoSets = l.setsGanhos - l.setsPerdidos;
        l.saldoPontos = l.pontosFeitos - l.pontosSofridos;
        l.pontos = l.vitorias * 2 + l.derrotas * 1;
    });

    linhas.sort((a, b) => {
        if (b.vitorias !== a.vitorias) return b.vitorias - a.vitorias;
        if (a.confrontoDiretoVitorias[b.atletaId]) return -1;
        if (b.confrontoDiretoVitorias[a.atletaId]) return 1;
        if (b.saldoSets !== a.saldoSets) return b.saldoSets - a.saldoSets;
        const razaoA = a.setsPerdidos === 0 ? a.setsGanhos : a.setsGanhos / a.setsPerdidos;
        const razaoB = b.setsPerdidos === 0 ? b.setsGanhos : b.setsGanhos / b.setsPerdidos;
        if (razaoB !== razaoA) return razaoB - razaoA;
        
        if (b.saldoPontos !== a.saldoPontos) return b.saldoPontos - a.saldoPontos;
        
        return 0;
    });

    linhas.forEach((l, i) => l.posicao = i + 1);
    return linhas;
  }
}
