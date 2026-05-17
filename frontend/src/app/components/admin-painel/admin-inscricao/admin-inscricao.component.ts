import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TorneioService } from '../../../services/torneio.service';
import { Torneio } from '../../../models/torneio.models';
import { ConfirmModalComponent } from '../../ui/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-admin-inscricao',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  template: `
    <div class="card">
      <h2 class="card-title">Inscrição de Atletas ({{torneio.atletas.length}})</h2>
      <div class="form-row">
        <input *ngIf="!modoImportacao" type="text" [(ngModel)]="novoAtletaNome" placeholder="Nome do atleta" (keyup.enter)="inscrever()" />
        <button *ngIf="!modoImportacao" (click)="inscrever()">Adicionar</button>
        
        <button class="btn-green" (click)="alternarModoImportacao()">
          {{ modoImportacao ? 'Voltar para Inscrição Única' : 'Importar Lista' }}
        </button>
      </div>

      <div class="import-area mt-3" *ngIf="modoImportacao">
        <p style="margin-top:0; color:var(--text-secondary); font-size: 0.9rem;">Cole a lista de nomes separados por vírgula ou por linha:</p>
        <textarea [(ngModel)]="listaImportacao" rows="5" style="width: 100%; border-radius: 6px; padding: 10px; background-color: var(--bg-color); color: var(--text-primary); border: 1px solid var(--border-color); resize: vertical;"></textarea>
        <button class="btn-green mt-3" (click)="importarLista()">Processar Importação</button>
      </div>
      
      <div class="atletas-grid mt-3">
        <div class="atleta-badge" *ngFor="let a of torneio.atletas">
          {{a.nome}}
          <span class="remove-btn" (click)="removerAtleta(a.id)">×</span>
        </div>
      </div>

      <hr class="my-4 border-color">

      <h2 class="card-title">Configurar e Iniciar Torneio</h2>
      <div class="form-row">
        <label>Grupos:</label>
        <select [(ngModel)]="tamanhoGrupoBase">
          <option [value]="3">3 Atletas</option>
          <option [value]="4">4 Atletas</option>
          <option [value]="5">5 Atletas</option>
        </select>
        
        <label>Formato:</label>
        <select [(ngModel)]="formatoGrupos">
          <option value="MD3">Melhor de 3 (MD3)</option>
          <option value="MD5">Melhor de 5 (MD5)</option>
        </select>
        
        <button class="btn-green" (click)="pedirGerarGrupos()" [disabled]="torneio.atletas.length < 3">
          Gerar Chaves e Iniciar
        </button>
      </div>
    </div>

    <app-confirm-modal 
      [show]="showModal" 
      title="Iniciar Torneio" 
      message="Atenção: Isso iniciará o torneio e gerará a fase de grupos. Continuar?"
      (confirm)="confirmarGerarGrupos()" 
      (cancel)="showModal = false">
    </app-confirm-modal>
  `
})
export class AdminInscricaoComponent {
  @Input() torneio!: Torneio;
  
  novoAtletaNome: string = '';
  tamanhoGrupoBase: number = 4;
  formatoGrupos: 'MD3' | 'MD5' = 'MD3';
  listaImportacao: string = '';
  modoImportacao: boolean = false;
  showModal: boolean = false;

  constructor(public torneioService: TorneioService) {}

  inscrever(): void {
    if (this.novoAtletaNome.trim()) {
      this.torneioService.adicionarAtleta(this.novoAtletaNome.trim());
      this.novoAtletaNome = '';
    }
  }

  alternarModoImportacao(): void {
    this.modoImportacao = !this.modoImportacao;
  }

  importarLista(): void {
    if (!this.listaImportacao.trim()) return;
    const nomes = this.listaImportacao.split(/[\n,]+/);
    this.torneioService.importarAtletas(nomes);
    this.listaImportacao = '';
    this.modoImportacao = false;
  }

  removerAtleta(id: string): void {
      this.torneioService.removerAtleta(id);
  }

  pedirGerarGrupos(): void {
      this.showModal = true;
  }

  confirmarGerarGrupos(): void {
      this.showModal = false;
      this.torneioService.gerarFaseGrupos(this.tamanhoGrupoBase, this.formatoGrupos);
  }
}
