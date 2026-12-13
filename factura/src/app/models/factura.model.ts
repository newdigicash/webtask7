export interface FacturaResumen {
  id: number;
  clave_acceso: string;
  numero_comprobante: string;
  fecha_emision: string;
  estado: string;
  importe_total: number | string;
  comprador: string;
  identificacion: string;
}

export interface FacturaDetalleItem {
  id: number;
  productoId: number | null;
  codigoPrincipal: string;
  codigoAuxiliar: string | null;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
  precioTotalSinImpuesto: number;
  tarifaIva: number;
  valorIva: number;
}

export interface FacturaPagoItem {
  id: number;
  codigo: string;
  descripcion: string;
  total: number;
  plazo: number;
  unidadTiempo: string;
}

export interface FacturaInfoAdicionalItem {
  id: number;
  nombre: string;
  valor: string;
}

export interface FacturaRideData {
  id: number;
  estado: string;
  ambiente: number;
  tipoEmision: number;
  claveAcceso: string;
  fechaAutorizacion: string;
  codDoc: string;
  estab: string;
  ptoEmi: string;
  secuencial: string;
  numeroComprobante: string;
  fechaEmision: string;
  moneda: string;
  empresa: {
    id: number;
    ruc: string;
    razonSocial: string;
    nombreComercial: string | null;
    dirMatriz: string;
    dirEstablecimiento: string;
    obligadoContabilidad: string;
    logoUrl: string | null;
  };
  comprador: {
    id: number;
    tipoIdentificacion: string;
    identificacion: string;
    razonSocial: string;
    direccion: string | null;
    correo: string | null;
    telefono: string | null;
  };
  totales: {
    totalSinImpuestos: number;
    totalDescuento: number;
    subtotalIva: number;
    valorIva: number;
    subtotalCero: number;
    propina: number;
    importeTotal: number;
  };
  detalles: FacturaDetalleItem[];
  pagos: FacturaPagoItem[];
  infoAdicional: FacturaInfoAdicionalItem[];
}
