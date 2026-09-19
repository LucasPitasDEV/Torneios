import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TorneioService } from '../../services/torneio.service';
import { Torneio, BancoDeDados, IdentidadeClube } from '../../models/torneio.models';
import { Subscription } from 'rxjs';
import { AdminInscricaoComponent } from './admin-inscricao/admin-inscricao.component';
import { AdminGruposComponent } from './admin-grupos/admin-grupos.component';
import { AdminMatamataComponent } from './admin-matamata/admin-matamata.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-painel',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminInscricaoComponent, AdminGruposComponent, AdminMatamataComponent],
  templateUrl: './admin-painel.component.html',
  styleUrl: './admin-painel.component.css',
  encapsulation: ViewEncapsulation.None
})
export class AdminPainelComponent implements OnInit, OnDestroy {
  db: BancoDeDados | null = null;
  torneio: Torneio | null = null;
  subDb: Subscription | null = null;
  subTorneio: Subscription | null = null;

  abaAtiva: 'gerenciamento' | 'auditoria' = 'gerenciamento';

  modalCompartilhar = false;
  linkEspectador = '';
  qrCodeUrl = '';
  whatsappUrl = '';
  modalEditarRegras = false;
  regrasTexto = '';
  linkCopiado = false;
  modalIdentidade = false;
  identidadeEdicao: IdentidadeClube = { ...this.torneioService.identidadePadrao };
  identidadeSalva = false;

  constructor(public torneioService: TorneioService) { }

  ngOnInit(): void {
    this.subDb = this.torneioService.db$.subscribe(db => this.db = db);
    this.subTorneio = this.torneioService.torneio$.subscribe(t => this.torneio = t);
    this.torneioService.carregarTorneio();
  }

  ngOnDestroy(): void {
    if (this.subDb) this.subDb.unsubscribe();
    if (this.subTorneio) this.subTorneio.unsubscribe();
  }

  setCategoria(id: string) {
    this.torneioService.selecionarCategoria(id);
  }

  novaCategoria() {
    const nome = prompt("Digite o nome da nova categoria (ex: Iniciantes):");
    if (nome && nome.trim()) {
      this.torneioService.criarCategoria(nome.trim());
    }
  }

  abrirIdentidade(): void {
    this.identidadeEdicao = { ...this.torneioService.identidade };
    this.identidadeSalva = false;
    this.modalIdentidade = true;
  }

  salvarIdentidade(): void {
    this.torneioService.salvarIdentidade(this.identidadeEdicao);
    this.identidadeSalva = true;
    setTimeout(() => this.modalIdentidade = false, 700);
  }

  fecharIdentidade(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.modalIdentidade = false;
    }
  }

  selecionarImagem(event: Event, campo: 'logoUrl' | 'bannerUrl'): void {
    const input = event.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) {
      alert('Selecione uma imagem válida.');
      return;
    }
    if (arquivo.size > 3 * 1024 * 1024) {
      alert('A imagem deve ter no máximo 3 MB.');
      input.value = '';
      return;
    }
    const leitor = new FileReader();
    leitor.onload = () => this.identidadeEdicao[campo] = String(leitor.result);
    leitor.readAsDataURL(arquivo);
  }

  imprimirSumulas(): void {
    window.print();
  }

  baixarAuditoriaIndividual(t: Torneio): void {
    if (!t || !t.logs) return;
    let csv = 'Data/Hora,Tipo,Mensagem\n';
    t.logs.forEach(log => {
      const d = new Date(log.timestamp).toLocaleString();
      const msg = log.mensagem.replace(/"/g, '""');
      csv += `"${d}","${log.tipo}","${msg}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `auditoria_${t.nome}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  baixarAuditoriaGeral(): void {
    if (!this.db) return;
    let csv = 'Torneio/Categoria,Data/Hora,Tipo,Mensagem\n';

    if (this.db.categorias) {
      this.db.categorias.forEach(cat => {
        if (cat.logs) {
          cat.logs.forEach(log => {
            const d = new Date(log.timestamp).toLocaleString();
            const msg = log.mensagem.replace(/"/g, '""');
            csv += `"${cat.nome} (Ativo)","${d}","${log.tipo}","${msg}"\n`;
          });
        }
      });
    }

    if (this.db.historico) {
      this.db.historico.forEach(hist => {
        if (hist.logs) {
          hist.logs.forEach(log => {
            const d = new Date(log.timestamp).toLocaleString();
            const msg = log.mensagem.replace(/"/g, '""');
            csv += `"${hist.nome} (Finalizado)","${d}","${log.tipo}","${msg}"\n`;
          });
        }
      });
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `auditoria_geral_todos_torneios.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // abrirCompartilhar(): void {
  abrirCompartilhar(): void {
    const host = window.location.hostname || 'localhost';
    const port = window.location.port || '4200';
    this.linkEspectador = `http://${host}:${port}/espectador`;
    const encoded = encodeURIComponent(this.linkEspectador);
    this.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encoded}`;
    this.linkCopiado = false;
    // Prepara link para WhatsApp com mensagem curta e o link
    const message = encodeURIComponent(`Acesse a Tela do Espectador: ${this.linkEspectador}`);
    this.whatsappUrl = `https://wa.me/?text=${message}`;
    this.modalCompartilhar = true;
  }

  fecharCompartilhar(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.modalCompartilhar = false;
    }
  }

  abrirEditarRegras(): void {
    this.modalEditarRegras = true;
    this.torneioService.getRules().subscribe({ next: txt => this.regrasTexto = txt || '', error: () => this.regrasTexto = '' });
  }

  salvarRegras(): void {
    this.torneioService.saveRules(this.regrasTexto).subscribe({
      next: () => { this.modalEditarRegras = false; },
      error: (err) => {
        console.error('Erro ao salvar regras:', err);
        const msg = err && err.error && err.error.erro ? err.error.erro : (err.message || err.statusText || 'Erro desconhecido');
        alert('Erro ao salvar regras: ' + msg);
      }
    });
  }

  copiarLink(): void {
    navigator.clipboard.writeText(this.linkEspectador).then(() => {
      this.linkCopiado = true;
      setTimeout(() => this.linkCopiado = false, 3000);
    });
  }
}
