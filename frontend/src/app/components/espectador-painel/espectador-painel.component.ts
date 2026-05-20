import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TorneioService } from '../../services/torneio.service';
import { Torneio, LinhaClassificacao, BancoDeDados } from '../../models/torneio.models';
import { Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-espectador-painel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './espectador-painel.component.html',
  styleUrl: './espectador-painel.component.css'
})
export class EspectadorPainelComponent implements OnInit, OnDestroy {
  db: BancoDeDados | null = null;
  torneio: Torneio | null = null;
  subDb: Subscription | null = null;
  subTorneio: Subscription | null = null;

  abaAtiva: 'jogos' | 'classificacao' | 'auditoria' | 'historico' | 'regras' | 'sobre' = 'jogos';
  
  celebracao: { show: boolean, vencedorNome: string, placar: string } = { show: false, vencedorNome: '', placar: '' };
  ultimoLogTimestamp: string | null = null;
  timerCelebracao: any = null;
  regrasTexto: string = '';

  constructor(public torneioService: TorneioService) {}

  ngOnInit(): void {
    this.subDb = this.torneioService.db$.subscribe(db => this.db = db);
    this.subTorneio = this.torneioService.torneio$.subscribe(t => {
        this.torneio = t;
        if (t && t.logs && t.logs.length > 0) {
            const log = t.logs[0];
            if (this.ultimoLogTimestamp === null) {
                this.ultimoLogTimestamp = log.timestamp;
            } else if (log.timestamp !== this.ultimoLogTimestamp && log.tipo === 'placar') {
                this.ultimoLogTimestamp = log.timestamp;
                const msg = log.mensagem;
                const placarMatch = msg.match(/registrado:\s*([0-9]+x[0-9]+)/);
                const vencedorMatch = msg.match(/Vencedor:\s*([^.]+)/);

                const placar = placarMatch ? placarMatch[1] : '';
                const vencedorNome = vencedorMatch ? vencedorMatch[1].trim() : 'Atleta';

                this.celebracao = { show: true, vencedorNome, placar };
                if (this.timerCelebracao) clearTimeout(this.timerCelebracao);
                this.timerCelebracao = setTimeout(() => this.celebracao.show = false, 7000);
            }
        }
    });
    this.torneioService.iniciarPolling(5000).subscribe();

    // Carregar regras personalizadas (se existirem)
    this.torneioService.getRules().subscribe({
      next: (txt) => this.regrasTexto = txt || '',
      error: () => this.regrasTexto = ''
    });
  }

  ngOnDestroy(): void {
    if (this.subDb) this.subDb.unsubscribe();
    if (this.subTorneio) this.subTorneio.unsubscribe();
    if (this.timerCelebracao) clearTimeout(this.timerCelebracao);
  }

  setAba(aba: 'jogos' | 'classificacao' | 'auditoria' | 'historico' | 'regras' | 'sobre'): void {
    this.abaAtiva = aba;
  }

  classificacao(grupo: any): LinhaClassificacao[] {
    return this.torneioService.calcularClassificacaoGrupo(grupo, this.torneio!);
  }

  podioPrincipal(): any {
    if (!this.torneio) return null;
    return this.torneioService.getPodio(this.torneio.chavePrincipal, this.torneio.atletas);
  }
  
  podioSecundario(): any {
    if (!this.torneio) return null;
    return this.torneioService.getPodio(this.torneio.chaveSecundaria, this.torneio.atletas);
  }
}
