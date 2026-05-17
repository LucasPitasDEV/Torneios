import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TorneioService } from '../../../services/torneio.service';
import { Torneio, LinhaClassificacao, Grupo } from '../../../models/torneio.models';
import { ConfirmModalComponent } from '../../ui/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-grupos',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  template: `
    <div class="fase-grupos">
      <div class="mb-3">
        <button class="btn-green" (click)="pedirMataMata()">Encerrar Fase de Grupos e Gerar Mata-Mata</button>
      </div>

      <div *ngFor="let grupo of torneio.grupos" class="grupo-container printable-group">
        <h2 class="grupo-title">{{grupo.nome}}</h2>
        
        <div class="tabela-classificacao no-print">
          <table>
            <thead>
              <tr>
                <th>Pos</th>
              <th>Atleta</th>
              <th>V-D</th>
              <th>Sets</th>
              <th>Pts. Tabela</th>
              <th>Saldo de Pontos (Soma)</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let linha of classificacao(grupo)">
              <td>{{linha.posicao}}º</td>
              <td>{{linha.nomeAtleta}}</td>
              <td>{{linha.vitorias}}-{{linha.derrotas}}</td>
              <td>{{linha.setsGanhos}}-{{linha.setsPerdidos}}</td>
              <td>{{linha.pontos}}</td>
              <td>{{linha.saldoPontos > 0 ? '+' : ''}}{{linha.saldoPontos}} <span style="font-size:0.8rem;color:#888;">({{linha.pontosFeitos}}-{{linha.pontosSofridos}})</span></td>
            </tr>
            </tbody>
          </table>
        </div>

        <div class="jogos-lista">
          <div class="jogo-card" *ngFor="let jogo of grupo.jogos">
            <div class="jogo-header">
              Árbitro: {{ torneioService.getAtletaNome(jogo.arbitroId || '') }}
              <span *ngIf="jogo.encerrado" class="badge-encerrado">Encerrado</span>
            </div>
            
            <div class="jogo-competidores">
               <span>{{ torneioService.getAtletaNome(jogo.atleta1Id) }}</span>
               <span class="vs">X</span>
               <span>{{ torneioService.getAtletaNome(jogo.atleta2Id) }}</span>
            </div>

            <div class="jogo-placar no-print" *ngIf="!jogo.encerrado">
             <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom: 10px; font-size: 0.9rem;">
                <div *ngFor="let i of maxSets()" style="display:flex; flex-direction:column; align-items:center;">
                   <span>{{i+1}}º Set</span>
                   <div>
                     <input type="number" min="0" [(ngModel)]="getParciais(jogo.id)[i].p1" [disabled]="isSetDisabled(jogo.id, i)" style="width: 45px; text-align:center; background: var(--bg-color); color: white; border: 1px solid var(--border-color); border-radius: 4px; padding: 4px;">
                     x
                     <input type="number" min="0" [(ngModel)]="getParciais(jogo.id)[i].p2" [disabled]="isSetDisabled(jogo.id, i)" style="width: 45px; text-align:center; background: var(--bg-color); color: white; border: 1px solid var(--border-color); border-radius: 4px; padding: 4px;">
                   </div>
                </div>
             </div>
             
             <div>
               <strong>Resultado: {{calcularSets(jogo.id).s1}} x {{calcularSets(jogo.id).s2}}</strong>
               <button class="ml-3" 
                       [disabled]="!validarPlacar(jogo.id)" 
                       (click)="confirmarPlacar(jogo.id, grupo.id)">
                 Confirmar
               </button>
               <div *ngIf="!validarPlacar(jogo.id)" style="color: #ffaa00; font-size: 0.75rem; margin-top: 5px; max-width: 150px;">
                 Placar inválido. Siga as regras de mesa (ex: 11x5, 12x10).
               </div>
             </div>
          </div>
          
          <div class="jogo-resultado no-print" *ngIf="jogo.encerrado">
             Placar Final: {{jogo.setAtleta1}} x {{jogo.setAtleta2}}
             <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:5px;">
                Parciais: <span *ngFor="let p of jogo.parciais">[{{p.p1}}x{{p.p2}}] </span>
             </div>
          </div>
            
            <!-- Sumula Print Only -->
            <div class="sumula-print only-print">
              <div class="sets-boxes" style="margin-bottom: 10px; font-size: 1.1rem;">
                <span *ngFor="let i of maxSets()" style="margin-right: 15px;">{{i+1}}º [&nbsp;&nbsp;&nbsp;&nbsp;x&nbsp;&nbsp;&nbsp;&nbsp;]</span>
              </div>
              <div class="assinatura-box">
                 Resultado (Sets): ____ x ____ <br><br>
                 Assinatura do Árbitro: _________________________________
              </div>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="todosEncerrados()" class="encerrar-grupos-banner no-print" style="margin-top: 30px; padding: 25px; background: linear-gradient(135deg, #1a365d 0%, #2a4365 100%); border: 2px solid var(--accent-blue); border-radius: 12px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
         <h2 style="color: gold; margin-top: 0; font-size: 1.8rem;">🏆 Fase de Grupos Concluída!</h2>
         <p style="color: #e2e8f0; font-size: 1.1rem; margin-bottom: 20px;">Todos os placares foram registrados com sucesso. O sistema já calculou as classificações e os critérios de desempate.</p>
         <button class="btn-green" (click)="pedirMataMata()" style="font-size: 1.2rem; padding: 15px 35px; box-shadow: 0 5px 15px rgba(0,255,100,0.3);">🚀 Avançar para o Mata-Mata (Gerar Chaves)</button>
      </div>

    </div>

    <app-confirm-modal 
      [show]="showModal" 
      title="Gerar Mata-Mata" 
      message="Atenção: Isso encerrará a fase de grupos e gerará o chaveamento. Continuar?"
      (confirm)="confirmarMataMata()" 
      (cancel)="showModal = false">
    </app-confirm-modal>

    <!-- MODAL DE COMEMORAÇÃO DE VITÓRIA -->
    <div *ngIf="celebracao.show" class="modal-overlay no-print" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.85); display: flex; justify-content: center; align-items: center; z-index: 9999; animation: fadeIn 0.3s ease;">
      <div class="modal-celebracao" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border: 2px solid gold; border-radius: 16px; padding: 35px 30px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 20px 50px rgba(255,215,0,0.3); animation: scaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);">
         <div style="font-size: 3.5rem; margin-bottom: 10px; animation: bounce 1s infinite alternate;">🏆🎉🏓</div>
         <h2 style="color: gold; margin: 0 0 10px 0; font-size: 1.8rem;">Vitória Confirmada!</h2>
         <p style="color: #94a3b8; font-size: 1rem; margin: 0 0 20px 0;">O placar de <strong>{{celebracao.placar}}</strong> foi registrado com sucesso na tabela oficial.</p>
         <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); padding: 15px; border-radius: 8px; margin-bottom: 25px;">
            <div style="font-size: 0.85rem; color: #cbd5e1; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Vencedor da Partida</div>
            <div style="font-size: 1.4rem; color: #38bdf8; font-weight: bold;">{{celebracao.vencedorNome}}</div>
         </div>
         <button class="btn-green" (click)="celebracao.show = false" style="width: 100%; padding: 14px; font-size: 1.1rem; border-radius: 8px; box-shadow: 0 4px 15px rgba(34,197,94,0.4);">Continuar Torneio</button>
      </div>
    </div>
  `
})
export class AdminGruposComponent {
  @Input() torneio!: Torneio;
  parciaisTemp = new Map<string, {p1: number|null, p2: number|null}[]>();
  showModal: boolean = false;
  celebracao: { show: boolean, vencedorNome: string, placar: string } = { show: false, vencedorNome: '', placar: '' };

  constructor(public torneioService: TorneioService) {}

  todosEncerrados(): boolean {
      if (!this.torneio || !this.torneio.grupos) return false;
      for (let g of this.torneio.grupos) {
          if (g.jogos.some(j => !j.encerrado)) return false;
      }
      return true;
  }

  pedirMataMata(): void {
      this.showModal = true;
  }

  confirmarMataMata(): void {
      this.showModal = false;
      this.torneioService.gerarMataMata();
  }

  getParciais(jogoId: string): {p1: number|null, p2: number|null}[] {
      if (!this.parciaisTemp.has(jogoId)) {
          this.parciaisTemp.set(jogoId, [
             {p1:null,p2:null}, {p1:null,p2:null}, {p1:null,p2:null}, {p1:null,p2:null}, {p1:null,p2:null}
          ]);
      }
      return this.parciaisTemp.get(jogoId)!;
  }

  maxSets(): number[] {
      const formato = this.torneio.config.formatoGrupos;
      return formato === 'MD3' ? [0,1,2] : [0,1,2,3,4];
  }

  isSetDisabled(jogoId: string, index: number): boolean {
      if (index === 0) return false;
      const parciais = this.getParciais(jogoId);
      let s1 = 0, s2 = 0;
      const winTarget = this.torneio.config.formatoGrupos === 'MD3' ? 2 : 3;
      for (let i = 0; i < index; i++) {
          const p = parciais[i];
          if (p.p1 != null && p.p2 != null) {
              if (p.p1 > p.p2) s1++;
              else if (p.p2 > p.p1) s2++;
          }
      }
      return s1 >= winTarget || s2 >= winTarget;
  }

  calcularSets(jogoId: string): {s1: number, s2: number} {
      const parciais = this.getParciais(jogoId);
      let s1 = 0, s2 = 0;
      const winTarget = this.torneio.config.formatoGrupos === 'MD3' ? 2 : 3;
      
      for (let i = 0; i < parciais.length; i++) {
          if (s1 >= winTarget || s2 >= winTarget) break;
          const p = parciais[i];
          if (p.p1 != null && p.p2 != null) {
              if (p.p1 > p.p2) s1++;
              else if (p.p2 > p.p1) s2++;
          }
      }
      return {s1, s2};
  }

  validarPlacar(jogoId: string): boolean {
      const parciais = this.getParciais(jogoId);
      let s1 = 0, s2 = 0;
      let setInvalido = false;
      const winTarget = this.torneio.config.formatoGrupos === 'MD3' ? 2 : 3;

      for (let i = 0; i < parciais.length; i++) {
          if (s1 >= winTarget || s2 >= winTarget) break;

          const p = parciais[i];
          if (p.p1 != null || p.p2 != null) {
              if (p.p1 == null || p.p2 == null) { setInvalido = true; break; }
              const v = (p.p1 === 11 && p.p2 <= 9) || 
                        (p.p2 === 11 && p.p1 <= 9) ||
                        (p.p1 >= 10 && p.p2 >= 10 && Math.abs(p.p1 - p.p2) === 2);
              
              if (!v) { setInvalido = true; break; }
              
              if (p.p1 > p.p2) s1++;
              else if (p.p2 > p.p1) s2++;
          }
      }

      if (setInvalido) return false;
      return s1 === winTarget || s2 === winTarget;
  }

  confirmarPlacar(jogoId: string, grupoId: string): void {
    if (this.validarPlacar(jogoId)) {
        const p = this.calcularSets(jogoId);
        const raw = this.getParciais(jogoId);
        
        const winTarget = this.torneio.config.formatoGrupos === 'MD3' ? 2 : 3;
        const parciaisSalvar = [];
        let s1 = 0, s2 = 0;
        
        for (let x of raw) {
            if (s1 >= winTarget || s2 >= winTarget) break;
            if (x.p1 != null && x.p2 != null) {
                parciaisSalvar.push({p1: x.p1, p2: x.p2});
                if (x.p1 > x.p2) s1++;
                else if (x.p2 > x.p1) s2++;
            }
        }
        this.torneioService.registrarPlacar(jogoId, p.s1, p.s2, parciaisSalvar, grupoId);
        
        const grupo = this.torneio.grupos.find(g => g.id === grupoId);
        const jogo = grupo?.jogos.find(j => j.id === jogoId);
        if (jogo) {
            const vencedorId = p.s1 > p.s2 ? jogo.atleta1Id : jogo.atleta2Id;
            const vencedorNome = this.torneioService.getAtletaNome(vencedorId);
            this.celebracao = {
                show: true,
                vencedorNome,
                placar: `${p.s1} x ${p.s2}`
            };
        }
    }
  }

  classificacao(grupo: Grupo): LinhaClassificacao[] {
    return this.torneioService.calcularClassificacaoGrupo(grupo, this.torneio);
  }
}
