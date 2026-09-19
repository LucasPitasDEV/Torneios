export interface Atleta {
  id: string;
  nome: string;
}

export interface Jogo {
  id: string;
  fase: 'grupos' | 'matamata_principal' | 'matamata_secundario';
  atleta1Id: string;
  atleta2Id: string;
  arbitroId?: string;
  setAtleta1: number;
  setAtleta2: number;
  encerrado: boolean;
  vencedorId?: string;
  grupoId?: string;
  isFinal?: boolean;
  isTerceiroLugar?: boolean;
  parciais?: {p1: number, p2: number}[];
  pontosTotaisA1?: number;
  pontosTotaisA2?: number;
}

export interface Grupo {
  id: string;
  nome: string;
  atletasIds: string[];
  jogos: Jogo[];
}

export interface LogAuditoria {
  timestamp: string;
  mensagem: string;
  tipo: 'criacao' | 'placar' | 'fase' | 'importacao' | 'erro';
}

export interface ConfiguracaoTorneio {
  tamanhoDoGrupo: number; // 3, 4 ou 5
  formatoGrupos: 'MD3' | 'MD5';
  formatoMataMata: 'MD3' | 'MD5';
}

export interface Torneio {
  id: string;
  nome: string;
  dataTermino?: string;
  ouroPrincipalId?: string;
  ouroPrincipalNome?: string;
  prataPrincipalId?: string;
  prataPrincipalNome?: string;
  bronzePrincipalId?: string;
  bronzePrincipalNome?: string;
  
  ouroSecundarioId?: string;
  ouroSecundarioNome?: string;
  prataSecundarioId?: string;
  prataSecundarioNome?: string;
  bronzeSecundarioId?: string;
  bronzeSecundarioNome?: string;
  config: ConfiguracaoTorneio;
  fase: 'inscricao' | 'grupos' | 'matamata' | 'finalizado';
  atletas: Atleta[];
  grupos: Grupo[];
  chavePrincipal: Jogo[];
  chaveSecundaria: Jogo[];
  logs: LogAuditoria[];
}

export interface BancoDeDados {
  categorias: Torneio[];
  historico: Torneio[];
  identidade?: IdentidadeClube;
}

export interface IdentidadeClube {
  nomeClube: string;
  slogan: string;
  logoUrl: string;
  bannerUrl: string;
  corPrimaria: string;
  corSecundaria: string;
}

export interface LinhaClassificacao {
  atletaId: string;
  nomeAtleta: string;
  vitorias: number;
  derrotas: number;
  setsGanhos: number;
  setsPerdidos: number;
  saldoSets: number;
  pontos: number;
  confrontoDiretoVitorias: { [id: string]: boolean };
  razaoSets: number;
  pontosFeitos: number;
  pontosSofridos: number;
  saldoPontos: number;
  posicao?: number;
}
