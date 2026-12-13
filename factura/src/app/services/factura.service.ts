import { Injectable } from '@angular/core';
import { FacturaResumen, FacturaRideData } from '../models/factura.model';

@Injectable({
  providedIn: 'root'
})
export class FacturaService {
  private readonly apiUrl = 'http://localhost:8080/api/';

  async listarFacturas(): Promise<FacturaResumen[]> {
    const response = await fetch(this.apiUrl, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Error al obtener las facturas.');
    }

    return payload.data as FacturaResumen[];
  }

  async obtenerRidePorId(id: number): Promise<FacturaRideData> {
    const response = await fetch(`${this.apiUrl}?id=${encodeURIComponent(id)}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Error al obtener los datos del RIDE.');
    }

    return payload.data as FacturaRideData;
  }
}
