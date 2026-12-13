<?php

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Factura.php';

class FacturaModel {
    private PDO $db;

    public function __construct() {
        $database = new Database();
        $conexion = $database->conectar();

        if ($conexion === null) {
            throw new RuntimeException('No se pudo establecer la conexión con la base de datos.');
        }

        $this->db = $conexion;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function listarFacturas(): array {
        $sql = "SELECT
                    f.id,
                    f.clave_acceso,
                    CONCAT(f.estab, '-', f.pto_emi, '-', f.secuencial) AS numero_comprobante,
                    f.fecha_emision,
                    f.estado,
                    f.importe_total,
                    COALESCE(c.razon_social, f.razon_social_comprador) AS comprador,
                    COALESCE(c.identificacion, f.identificacion_comprador) AS identificacion
                FROM facturas f
                INNER JOIN clientes c ON f.cliente_id = c.id
                ORDER BY f.id DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function obtenerRidePorId(int $id): ?Factura {
        $sql = "SELECT
                    f.id,
                    f.empresa_id,
                    f.cliente_id,
                    f.estado,
                    f.ambiente,
                    f.tipo_emision,
                    f.clave_acceso,
                    f.fecha_autorizacion,
                    f.cod_doc,
                    f.estab,
                    f.pto_emi,
                    f.secuencial,
                    f.fecha_emision,
                    f.moneda,
                    f.total_sin_impuestos,
                    f.total_descuento,
                    f.subtotal_iva,
                    f.valor_iva,
                    f.subtotal_cero,
                    f.propina,
                    f.importe_total,
                    COALESCE(e.ruc, f.ruc) AS ruc,
                    COALESCE(e.razon_social, f.razon_social) AS razon_social,
                    COALESCE(e.nombre_comercial, f.nombre_comercial) AS nombre_comercial,
                    COALESCE(e.dir_matriz, f.dir_matriz) AS dir_matriz,
                    COALESCE(e.dir_establecimiento, f.dir_establecimiento) AS dir_establecimiento,
                    COALESCE(e.obligado_contabilidad, f.obligado_contabilidad) AS obligado_contabilidad,
                    e.logo_url,
                    COALESCE(c.tipo_identificacion, f.tipo_identificacion_comprador) AS tipo_identificacion_comprador,
                    COALESCE(c.identificacion, f.identificacion_comprador) AS identificacion_comprador,
                    COALESCE(c.razon_social, f.razon_social_comprador) AS razon_social_comprador,
                    COALESCE(c.direccion, f.direccion_comprador) AS direccion_comprador,
                    c.correo AS correo_comprador,
                    c.telefono AS telefono_comprador
                FROM facturas f
                INNER JOIN empresas e ON f.empresa_id = e.id
                INNER JOIN clientes c ON f.cliente_id = c.id
                WHERE f.id = :id
                LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $fila = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$fila) {
            return null;
        }

        $ride = new Factura();
        $ride->id = (int) $fila['id'];
        $ride->empresaId = (int) $fila['empresa_id'];
        $ride->clienteId = (int) $fila['cliente_id'];
        $ride->estado = (string) $fila['estado'];
        $ride->ambiente = (int) $fila['ambiente'];
        $ride->tipoEmision = (int) $fila['tipo_emision'];
        $ride->claveAcceso = (string) $fila['clave_acceso'];
        $ride->fechaAutorizacion = (string) $fila['fecha_autorizacion'];
        $ride->codDoc = (string) $fila['cod_doc'];
        $ride->estab = (string) $fila['estab'];
        $ride->ptoEmi = (string) $fila['pto_emi'];
        $ride->secuencial = (string) $fila['secuencial'];
        $ride->numeroComprobante = $ride->estab . '-' . $ride->ptoEmi . '-' . $ride->secuencial;
        $ride->fechaEmision = (string) $fila['fecha_emision'];
        $ride->moneda = (string) $fila['moneda'];

        $ride->ruc = (string) $fila['ruc'];
        $ride->razonSocial = (string) $fila['razon_social'];
        $ride->nombreComercial = $fila['nombre_comercial'] !== null ? (string) $fila['nombre_comercial'] : null;
        $ride->dirMatriz = (string) $fila['dir_matriz'];
        $ride->dirEstablecimiento = (string) $fila['dir_establecimiento'];
        $ride->obligadoContabilidad = (string) $fila['obligado_contabilidad'];
        $ride->logoUrl = $fila['logo_url'] !== null ? (string) $fila['logo_url'] : null;

        $ride->tipoIdentificacionComprador = (string) $fila['tipo_identificacion_comprador'];
        $ride->identificacionComprador = (string) $fila['identificacion_comprador'];
        $ride->razonSocialComprador = (string) $fila['razon_social_comprador'];
        $ride->direccionComprador = $fila['direccion_comprador'] !== null ? (string) $fila['direccion_comprador'] : null;
        $ride->correoComprador = $fila['correo_comprador'] !== null ? (string) $fila['correo_comprador'] : null;
        $ride->telefonoComprador = $fila['telefono_comprador'] !== null ? (string) $fila['telefono_comprador'] : null;

        $ride->totalSinImpuestos = (float) $fila['total_sin_impuestos'];
        $ride->totalDescuento = (float) $fila['total_descuento'];
        $ride->subtotalIva = (float) $fila['subtotal_iva'];
        $ride->valorIva = (float) $fila['valor_iva'];
        $ride->subtotalCero = (float) $fila['subtotal_cero'];
        $ride->propina = (float) $fila['propina'];
        $ride->importeTotal = (float) $fila['importe_total'];

        $ride->detalles = $this->obtenerDetalles($ride->id);
        $ride->pagos = $this->obtenerPagos($ride->id);
        $ride->infoAdicional = $this->obtenerInfoAdicional($ride->id);

        return $ride;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function obtenerDetalles(int $facturaId): array {
        $sql = "SELECT
                    id,
                    producto_id,
                    codigo_principal,
                    codigo_auxiliar,
                    descripcion,
                    cantidad,
                    precio_unitario,
                    descuento,
                    precio_total_sin_impuesto,
                    tarifa_iva,
                    valor_iva
                FROM factura_detalles
                WHERE factura_id = :factura_id
                ORDER BY id ASC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':factura_id' => $facturaId]);
        $filas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(static function (array $d): array {
            return [
                'id' => (int) $d['id'],
                'productoId' => $d['producto_id'] !== null ? (int) $d['producto_id'] : null,
                'codigoPrincipal' => (string) $d['codigo_principal'],
                'codigoAuxiliar' => $d['codigo_auxiliar'] !== null ? (string) $d['codigo_auxiliar'] : null,
                'descripcion' => (string) $d['descripcion'],
                'cantidad' => (float) $d['cantidad'],
                'precioUnitario' => (float) $d['precio_unitario'],
                'descuento' => (float) $d['descuento'],
                'precioTotalSinImpuesto' => (float) $d['precio_total_sin_impuesto'],
                'tarifaIva' => (float) $d['tarifa_iva'],
                'valorIva' => (float) $d['valor_iva'],
            ];
        }, $filas);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function obtenerPagos(int $facturaId): array {
        $sql = "SELECT
                    fp.id,
                    fp.forma_pago_codigo,
                    cat.descripcion AS forma_pago_descripcion,
                    fp.total,
                    fp.plazo,
                    fp.unidad_tiempo
                FROM factura_pagos fp
                INNER JOIN formas_pago cat ON fp.forma_pago_codigo = cat.codigo
                WHERE fp.factura_id = :factura_id
                ORDER BY fp.id ASC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':factura_id' => $facturaId]);
        $filas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(static function (array $p): array {
            return [
                'id' => (int) $p['id'],
                'codigo' => (string) $p['forma_pago_codigo'],
                'descripcion' => (string) $p['forma_pago_descripcion'],
                'total' => (float) $p['total'],
                'plazo' => $p['plazo'] !== null ? (float) $p['plazo'] : 0.0,
                'unidadTiempo' => $p['unidad_tiempo'] !== null ? (string) $p['unidad_tiempo'] : 'dias',
            ];
        }, $filas);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function obtenerInfoAdicional(int $facturaId): array {
        $sql = "SELECT
                    id,
                    nombre,
                    valor
                FROM factura_info_adicional
                WHERE factura_id = :factura_id
                ORDER BY id ASC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':factura_id' => $facturaId]);
        $filas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(static function (array $info): array {
            return [
                'id' => (int) $info['id'],
                'nombre' => (string) $info['nombre'],
                'valor' => (string) $info['valor'],
            ];
        }, $filas);
    }
}
