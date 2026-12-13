import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FacturaResumen } from '../../models/factura.model';
import { FacturaService } from '../../services/factura.service';
import { RidePdfService } from '../../services/ride-pdf.service';

@Component({
  selector: 'app-facturas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './facturas.component.html',
  styleUrl: './facturas.component.css'
})
export class FacturasComponent implements OnInit {
  facturas = signal<FacturaResumen[]>([]);
  cargando = signal(false);
  generandoId = signal<number | null>(null);
  errorMensaje = signal<string | null>(null);

  constructor(
    private readonly facturaService: FacturaService,
    private readonly ridePdfService: RidePdfService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.listarFacturas();
  }

  async listarFacturas(): Promise<void> {
    this.cargando.set(true);
    this.errorMensaje.set(null);

    try {
      const data = await this.facturaService.listarFacturas();
      this.facturas.set(data);
    } catch (error) {
      this.errorMensaje.set(error instanceof Error ? error.message : 'Error al cargar facturas.');
    } finally {
      this.cargando.set(false);
    }
  }

  async mostrarRide(facturaId: number): Promise<void> {
    this.generandoId.set(facturaId);
    this.errorMensaje.set(null);

    try {
      const rideData = await this.facturaService.obtenerRidePorId(facturaId);
      this.ridePdfService.mostrarRidePdf(rideData);
    } catch (error) {
      this.errorMensaje.set(error instanceof Error ? error.message : 'Error al generar el RIDE.');
    } finally {
      this.generandoId.set(null);
    }
  }
}
