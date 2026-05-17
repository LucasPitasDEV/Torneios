import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TorneioService } from '../../../services/torneio.service';
import { Torneio } from '../../../models/torneio.models';
import { ConfirmModalComponent } from '../../ui/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-matamata',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  template: `
    <div class="fase-matamata">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h2 style="margin: 0;">Mata-Mata ({{torneio.config.formatoMataMata}})</h2>
        <button class="btn-red" *ngIf="podioPrincipal() || podioSecundario()" (click)="pedirEncerrar()">Encerrar Torneio e Salvar no Histórico</button>
      </div>
      
      <div *ngIf="podioPrincipal()" class="champion-banner ouro" style="text-align: left;">
         <h3 style="margin-top:0">🏆 Pódio Chave Principal ({{torneio.nome}})</h3>
         <p style="margin:2px 0">🥇 Ouro: {{podioPrincipal().ouro?.nome}}</p>
         <p style="margin:2px 0">🥈 Prata: {{podioPrincipal().prata?.nome}}</p>
         <p style="margin:2px 0">🥉 Bronze: {{podioPrincipal().bronze?.nome}}</p>
      </div>

      <div *ngIf="podioSecundario()" class="champion-banner prata" style="text-align: left;">
         <h3 style="margin-top:0">🏆 Pódio Chave Secundária ({{torneio.nome}})</h3>
         <p style="margin:2px 0">🥇 Ouro: {{podioSecundario().ouro?.nome}}</p>
         <p style="margin:2px 0">🥈 Prata: {{podioSecundario().prata?.nome}}</p>
         <p style="margin:2px 0">🥉 Bronze: {{podioSecundario().bronze?.nome}}</p>
      </div>
      
      <div class="matamata-grid">
        <div class="chave-container">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
             <h3 style="margin:0;">Chave Principal (A)</h3>
          </div>
          <div class="jogo-card" *ngFor="let jogo of torneio.chavePrincipal" [ngStyle]="{'border': jogo.isFinal ? '2px solid gold' : (jogo.isTerceiroLugar ? '2px solid #cd7f32' : '')}">
            <div class="jogo-header">
              <span *ngIf="jogo.isFinal" class="badge-encerrado" style="background-color: gold; color: black; font-weight: bold;">Final Ouro</span>
              <span *ngIf="jogo.isTerceiroLugar" class="badge-encerrado" style="background-color: #cd7f32; color: white;">Disputa 3º Lugar</span>
              <span *ngIf="jogo.encerrado && !jogo.isFinal && !jogo.isTerceiroLugar" class="badge-encerrado">Encerrado</span>
            </div>
            <div class="jogo-competidores">
               <span>{{ torneioService.getAtletaNome(jogo.atleta1Id) }}</span>
               <span class="vs">X</span>
               <span>{{ torneioService.getAtletaNome(jogo.atleta2Id) }}</span>
            </div>
            
            <div class="jogo-placar no-print" *ngIf="!jogo.encerrado">
               <div style="display:flex; justify-content:center; align-items:center; gap:15px; margin-bottom: 15px;">
                  <span>Sets Ganhos:</span>
                  <input type="number" min="0" [(ngModel)]="getSetsTemp(jogo.id).s1" style="width: 55px; text-align:center; background: var(--bg-color); color: white; border: 1px solid var(--border-color); border-radius: 4px; padding: 6px; font-size: 1.1rem; font-weight: bold;">
                  <span style="font-weight:bold;">X</span>
                  <input type="number" min="0" [(ngModel)]="getSetsTemp(jogo.id).s2" style="width: 55px; text-align:center; background: var(--bg-color); color: white; border: 1px solid var(--border-color); border-radius: 4px; padding: 6px; font-size: 1.1rem; font-weight: bold;">
               </div>
               
               <div style="text-align:center;">
                 <button class="btn-green" 
                         [disabled]="!validarPlacar(jogo.id)" 
                         (click)="confirmarPlacar(jogo.id)">
                   Confirmar Resultado
                 </button>
                 <div *ngIf="!validarPlacar(jogo.id)" style="color: #ffaa00; font-size: 0.75rem; margin-top: 5px;">
                   Placar inválido para {{torneio.config.formatoMataMata}} (ex: 3x0, 3x1, 3x2).
                 </div>
               </div>
            </div>
            <div class="jogo-resultado" *ngIf="jogo.encerrado">
               Placar Final: {{jogo.setAtleta1}} x {{jogo.setAtleta2}}
               <br>Vencedor: {{ torneioService.getAtletaNome(jogo.vencedorId || '') }}
               <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:5px;">
                  Parciais: <span *ngFor="let p of jogo.parciais">[{{p.p1}}x{{p.p2}}] </span>
               </div>
            </div>
          </div>
          <div class="mt-3 no-print" style="text-align: center;">
             <button class="btn-green" *ngIf="podeAvancar('principal')" (click)="avancarRodada('principal')" style="padding: 12px 25px; font-size: 1.1rem;">🚀 Avançar Rodada (Chave A)</button>
          </div>
        </div>

        <div class="chave-container">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
             <h3 style="margin:0;">Chave Secundária (B)</h3>
          </div>
          <div class="jogo-card" *ngFor="let jogo of torneio.chaveSecundaria" [ngStyle]="{'border': jogo.isFinal ? '2px solid gold' : (jogo.isTerceiroLugar ? '2px solid #cd7f32' : '')}">
            <div class="jogo-header">
              <span *ngIf="jogo.isFinal" class="badge-encerrado" style="background-color: gold; color: black; font-weight: bold;">Final Ouro</span>
              <span *ngIf="jogo.isTerceiroLugar" class="badge-encerrado" style="background-color: #cd7f32; color: white;">Disputa 3º Lugar</span>
              <span *ngIf="jogo.encerrado && !jogo.isFinal && !jogo.isTerceiroLugar" class="badge-encerrado">Encerrado</span>
            </div>
            <div class="jogo-competidores">
               <span>{{ torneioService.getAtletaNome(jogo.atleta1Id) }}</span>
               <span class="vs">X</span>
               <span>{{ torneioService.getAtletaNome(jogo.atleta2Id) }}</span>
            </div>
            
            <div class="jogo-placar no-print" *ngIf="!jogo.encerrado">
               <div style="display:flex; justify-content:center; align-items:center; gap:15px; margin-bottom: 15px;">
                  <span>Sets Ganhos:</span>
                  <input type="number" min="0" [(ngModel)]="getSetsTemp(jogo.id).s1" style="width: 55px; text-align:center; background: var(--bg-color); color: white; border: 1px solid var(--border-color); border-radius: 4px; padding: 6px; font-size: 1.1rem; font-weight: bold;">
                  <span style="font-weight:bold;">X</span>
                  <input type="number" min="0" [(ngModel)]="getSetsTemp(jogo.id).s2" style="width: 55px; text-align:center; background: var(--bg-color); color: white; border: 1px solid var(--border-color); border-radius: 4px; padding: 6px; font-size: 1.1rem; font-weight: bold;">
               </div>
               
               <div style="text-align:center;">
                 <button class="btn-green" 
                         [disabled]="!validarPlacar(jogo.id)" 
                         (click)="confirmarPlacar(jogo.id)">
                   Confirmar Resultado
                 </button>
                 <div *ngIf="!validarPlacar(jogo.id)" style="color: #ffaa00; font-size: 0.75rem; margin-top: 5px;">
                   Placar inválido para {{torneio.config.formatoMataMata}} (ex: 3x0, 3x1, 3x2).
                 </div>
               </div>
            </div>
            <div class="jogo-resultado" *ngIf="jogo.encerrado">
               Placar Final: {{jogo.setAtleta1}} x {{jogo.setAtleta2}}
               <br>Vencedor: {{ torneioService.getAtletaNome(jogo.vencedorId || '') }}
               <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:5px;">
                  Parciais: <span *ngFor="let p of jogo.parciais">[{{p.p1}}x{{p.p2}}] </span>
               </div>
            </div>
          </div>
          <div class="mt-3 no-print" style="text-align: center;">
             <button class="btn-green" *ngIf="podeAvancar('secundaria')" (click)="avancarRodada('secundaria')" style="padding: 12px 25px; font-size: 1.1rem;">🚀 Avançar Rodada (Chave B)</button>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-modal 
      [show]="showModal" 
      title="Encerrar Torneio" 
      message="Tem certeza? Isso arquivará este torneio e limpará a tela para o próximo campeonato!"
      (confirm)="confirmarEncerrar()" 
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
export class AdminMatamataComponent {
  @Input() torneio!: Torneio;
  setsTemp = new Map<string, {s1: number|null, s2: number|null}>();
  showModal: boolean = false;
  celebracao: { show: boolean, vencedorNome: string, placar: string } = { show: false, vencedorNome: '', placar: '' };

  constructor(public torneioService: TorneioService) {}

  podeAvancar(tipo: 'principal' | 'secundaria'): boolean {
    const chave = tipo === 'principal' ? this.torneio.chavePrincipal : this.torneio.chaveSecundaria;
    if (chave.length === 0 || chave.some(j => !j.encerrado)) return false;
    if (chave.some(j => j.isFinal)) return false;
    const ultimosJogos = [];
    for (let i = 0; i < chave.length; i++) {
        const jogo = chave[i];
        const vencedor = jogo.vencedorId;
        const jogouDeNovo = chave.slice(i + 1).some(j => j.atleta1Id === vencedor || j.atleta2Id === vencedor);
        if (!jogouDeNovo) ultimosJogos.push(jogo);
    }
    return ultimosJogos.length > 1;
  }

  avancarRodada(tipo: 'principal' | 'secundaria'): void {
    this.torneioService.gerarProximaRodadaMataMata(tipo);
  }

  podioPrincipal(): any {
    if (!this.torneio) return null;
    return this.torneioService.getPodio(this.torneio.chavePrincipal, this.torneio.atletas);
  }
  
  podioSecundario(): any {
    if (!this.torneio) return null;
    return this.torneioService.getPodio(this.torneio.chaveSecundaria, this.torneio.atletas);
  }

  pedirEncerrar(): void {
      this.showModal = true;
  }

  confirmarEncerrar(): void {
      this.showModal = false;
      this.torneioService.encerrarTorneio();
  }

  getSetsTemp(jogoId: string): {s1: number|null, s2: number|null} {
      if (!this.setsTemp.has(jogoId)) {
          this.setsTemp.set(jogoId, {s1: null, s2: null});
      }
      return this.setsTemp.get(jogoId)!;
  }

  validarPlacar(jogoId: string): boolean {
      const s = this.getSetsTemp(jogoId);
      if (s.s1 == null || s.s2 == null) return false;
      if (s.s1 < 0 || s.s2 < 0) return false;

      const winTarget = this.torneio.config.formatoMataMata === 'MD3' ? 2 : 3;
      if (s.s1 === winTarget && s.s2 < winTarget) return true;
      if (s.s2 === winTarget && s.s1 < winTarget) return true;
      return false;
  }

  confirmarPlacar(jogoId: string): void {
    if (this.validarPlacar(jogoId)) {
        const s = this.getSetsTemp(jogoId);
        this.torneioService.registrarPlacar(jogoId, s.s1!, s.s2!, []);
        
        let jogo = this.torneio.chavePrincipal.find(j => j.id === jogoId);
        if (!jogo) jogo = this.torneio.chaveSecundaria.find(j => j.id === jogoId);
        if (jogo) {
            const vencedorId = s.s1! > s.s2! ? jogo.atleta1Id : jogo.atleta2Id;
            const vencedorNome = this.torneioService.getAtletaNome(vencedorId);
            this.celebracao = {
                show: true,
                vencedorNome,
                placar: `${s.s1} x ${s.s2}`
            };
        }
    }
  }
}
