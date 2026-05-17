import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" *ngIf="show">
      <div class="modal-content">
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <div class="modal-actions">
          <button class="btn-cancel" (click)="onCancel()">Cancelar</button>
          <button class="btn-confirm" (click)="onConfirm()">Confirmar</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.6); display: flex; justify-content: center; align-items: center; z-index: 9999; }
    .modal-content { background: var(--surface-color); padding: 20px; border-radius: 8px; max-width: 400px; width: 90%; border: 1px solid var(--border-color); color: var(--text-primary); }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
    .btn-cancel { background: #555; color: white; border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer; }
    .btn-cancel:hover { background: #444; }
    .btn-confirm { background: var(--accent-blue); color: white; border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer; }
    .btn-confirm:hover { background: #0044aa; }
    h3 { margin-top: 0; }
  `]
})
export class ConfirmModalComponent {
  @Input() show: boolean = false;
  @Input() title: string = 'Atenção';
  @Input() message: string = '';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm() { this.confirm.emit(); }
  onCancel() { this.cancel.emit(); }
}
