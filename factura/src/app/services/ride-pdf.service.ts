import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import { FacturaRideData } from '../models/factura.model';

@Injectable({
  providedIn: 'root'
})
export class RidePdfService {
  mostrarRidePdf(ride: FacturaRideData): void {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const marginX = 12;
    let y = 14;

    // emisor
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(ride.empresa.nombreComercial || ride.empresa.razonSocial, marginX, y);

    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Razón social: ${ride.empresa.razonSocial}`, marginX, y);
    y += 5;
    doc.text(`Dir. Matriz: ${ride.empresa.dirMatriz}`, marginX, y);
    y += 5;
    doc.text(`Dir. Establecimiento: ${ride.empresa.dirEstablecimiento}`, marginX, y);
    y += 5;
    doc.text(`Obligado a llevar contabilidad: ${ride.empresa.obligadoContabilidad}`, marginX, y);

    // Factura, Autorización y Clave de acceso
    const boxX = 108;
    const boxW = 90;
    const boxY = 10;
    const boxH = 56;

    doc.rect(boxX, boxY, boxW, boxH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`R.U.C.: ${ride.empresa.ruc}`, boxX + 3, boxY + 6);
    doc.text(`FACTURA No.: ${ride.numeroComprobante}`, boxX + 3, boxY + 11.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    //doc.text(`No.: ${ride.numeroComprobante}`, boxX + 3, boxY + 17);
    doc.text('NÚMERO DE AUTORIZACIÓN:', boxX + 3, boxY + 17);
    doc.setFontSize(7.3);
    doc.text(ride.claveAcceso, boxX + 3, boxY + 21.5);

    doc.setFontSize(8.2);
    doc.text(`FECHA Y HORA AUTORIZACIÓN: ${ride.fechaAutorizacion}`, boxX + 3, boxY + 26.5);
    const ambienteTexto = ride.ambiente === 2 ? 'PRODUCCIÓN' : 'PRUEBAS';
    const emisionTexto = ride.tipoEmision === 1 ? 'NORMAL' : String(ride.tipoEmision);
    doc.text(`AMBIENTE: ${ambienteTexto}`, boxX + 3, boxY + 31.5);
    doc.text(`EMISIÓN: ${emisionTexto}`, boxX + 48, boxY + 31.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text('CLAVE DE ACCESO:', boxX + 3, boxY + 36);

    this.dibujarCodigoBarras(doc, ride.claveAcceso, boxX + 3, boxY + 37.5, boxW - 6, 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text(ride.claveAcceso, boxX + 3, boxY + 53.5);

    y = Math.max(y + 6, boxY + boxH + 4);

    // Datos del cliente
    doc.rect(marginX, y, 186, 18);
    doc.setFontSize(8.5);
    doc.text(`Razón Social / Nombres y Apellidos: ${ride.comprador.razonSocial}`, marginX + 3, y + 5.5);
    doc.text(`Identificación: ${ride.comprador.identificacion}`, marginX + 130, y + 5.5);
    doc.text(`Fecha Emisión: ${ride.fechaEmision}`, marginX + 3, y + 11);
    doc.text(`Dirección: ${ride.comprador.direccion || ''}`, marginX + 3, y + 16);

    y += 23;

    // Detalle
    const detX = marginX;
    const detW = 186;
    const colX = {
      codigo: detX,
      auxiliar: detX + 22,
      cantidad: detX + 42,
      descripcion: detX + 58,
      unitario: detX + 132,
      descuento: detX + 151,
      subtotal: detX + 168,
      fin: detX + detW
    };
    const rowH = 7;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.rect(detX, y, detW, rowH);
    this.dibujarLineasVerticales(doc, [
      colX.auxiliar,
      colX.cantidad,
      colX.descripcion,
      colX.unitario,
      colX.descuento,
      colX.subtotal
    ], y, rowH);

    doc.text('Cod Principal', colX.codigo + 1.5, y + 4.8);
    doc.text('Cod. Aux.', colX.auxiliar + 1.5, y + 4.8);
    doc.text('Cant.', colX.cantidad + 1.5, y + 4.8);
    doc.text('Descripción', colX.descripcion + 1.5, y + 4.8);
    doc.text('P. Unitario', colX.unitario + 1.5, y + 4.8);
    doc.text('Desc.', colX.descuento + 1.5, y + 4.8);
    doc.text('Total', colX.subtotal + 1.5, y + 4.8);

    y += rowH;
    doc.setFont('helvetica', 'normal');

    for (const item of ride.detalles) {
      doc.rect(detX, y, detW, rowH);
      this.dibujarLineasVerticales(doc, [
        colX.auxiliar,
        colX.cantidad,
        colX.descripcion,
        colX.unitario,
        colX.descuento,
        colX.subtotal
      ], y, rowH);

      doc.text(item.codigoPrincipal, colX.codigo + 1.5, y + 4.8);
      doc.text(item.codigoAuxiliar || '', colX.auxiliar + 1.5, y + 4.8);
      doc.text(item.cantidad.toFixed(2), colX.cantidad + 1.5, y + 4.8);
      doc.text(item.descripcion.slice(0, 42), colX.descripcion + 1.5, y + 4.8);
      doc.text(item.precioUnitario.toFixed(2), colX.unitario + 1.5, y + 4.8);
      doc.text(item.descuento.toFixed(2), colX.descuento + 1.5, y + 4.8);
      doc.text(item.precioTotalSinImpuesto.toFixed(2), colX.subtotal + 1.5, y + 4.8);
      y += rowH;
    }

    y += 5;

    // Formas de pago e Info adicional
    const leftW = 112;
    const pCol = {
      forma: marginX,
      valor: marginX + 68,
      plazo: marginX + 86,
      tiempo: marginX + 98
    };
    const pRowH = 6.5;
    let pagosY = y;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.rect(marginX, pagosY, leftW, pRowH);
    this.dibujarLineasVerticales(doc, [pCol.valor, pCol.plazo, pCol.tiempo], pagosY, pRowH);
    doc.text('Forma de Pago', pCol.forma + 1.5, pagosY + 4.3);
    doc.text('Valor', pCol.valor + 1.5, pagosY + 4.3);
    doc.text('Plazo', pCol.plazo + 1.5, pagosY + 4.3);
    doc.text('Tiempo', pCol.tiempo + 1.5, pagosY + 4.3);
    pagosY += pRowH;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    for (const pago of ride.pagos) {
      doc.rect(marginX, pagosY, leftW, pRowH);
      this.dibujarLineasVerticales(doc, [pCol.valor, pCol.plazo, pCol.tiempo], pagosY, pRowH);
      doc.text(pago.descripcion.slice(0, 38), pCol.forma + 1.5, pagosY + 4.3);
      doc.text(pago.total.toFixed(2), pCol.valor + 1.5, pagosY + 4.3);
      doc.text(String(pago.plazo ?? 0), pCol.plazo + 1.5, pagosY + 4.3);
      doc.text(pago.unidadTiempo || 'dias', pCol.tiempo + 1.5, pagosY + 4.3);
      pagosY += pRowH;
    }

    if (ride.infoAdicional.length > 0) {
      const infoX = marginX;
      const infoW = leftW;
      const infoY = pagosY + 5;
      const lineStep = 5;
      const headerH = 6;
      const bodyH = ride.infoAdicional.length * lineStep + 3;
      const totalInfoH = headerH + bodyH;

      doc.rect(infoX, infoY, infoW, totalInfoH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('Información Adicional', infoX + 2, infoY + 4.3);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      let textY = infoY + headerH + 3.5;

      for (const info of ride.infoAdicional) {
        doc.text(`${info.nombre}: ${info.valor}`, infoX + 2, textY);
        textY += lineStep;
      }
    }

    // Totales
    const totX = 128;
    const totW = 70;
    let totY = y;
    const filasTotales: Array<[string, string]> = [
      ['Subtotal 15%', ride.totales.subtotalIva.toFixed(2)],
      ['Subtotal 0%', ride.totales.subtotalCero.toFixed(2)],
      ['Subtotal no sujeto de IVA', '0.00'],
      ['Subtotal sin impuestos', ride.totales.totalSinImpuestos.toFixed(2)],
      ['Descuento', ride.totales.totalDescuento.toFixed(2)],
      ['IVA 15%', ride.totales.valorIva.toFixed(2)],
      ['VALOR TOTAL', ride.totales.importeTotal.toFixed(2)]
    ];

    for (const [etiqueta, valor] of filasTotales) {
      doc.rect(totX, totY, totW, 6.5);
      doc.setFont('helvetica', etiqueta === 'VALOR TOTAL' ? 'bold' : 'normal');
      doc.text(etiqueta, totX + 2, totY + 4.5);
      doc.text(valor, totX + totW - 16, totY + 4.5);
      totY += 6.5;
    }

    const pdfUrl = doc.output('bloburl');
    window.open(pdfUrl, '_blank');
  }

  private dibujarCodigoBarras(
    doc: jsPDF,
    claveAcceso: string,
    x: number,
    y: number,
    ancho: number,
    alto: number
  ): void {
    doc.setFillColor(0, 0, 0);
    let cursorX = x;
    const limiteX = x + ancho;
    const fuente = claveAcceso.length > 0 ? claveAcceso : '0123456789';

    for (let i = 0; i < fuente.length && cursorX < limiteX; i++) {
      const digito = parseInt(fuente[i], 10);
      const valor = Number.isNaN(digito) ? fuente.charCodeAt(i) : digito;

      const anchoBarra = ((valor % 3) + 1) * 0.45;
      const espacio = (((valor + i) % 3) + 1) * 0.4;

      if (cursorX + anchoBarra <= limiteX) {
        doc.rect(cursorX, y, anchoBarra, alto, 'F');
      }

      cursorX += anchoBarra + espacio;
    }
  }

  private dibujarLineasVerticales(doc: jsPDF, posicionesX: number[], y: number, alto: number): void {
    for (const x of posicionesX) {
      doc.line(x, y, x, y + alto);
    }
  }
}
