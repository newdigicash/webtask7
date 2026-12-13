<?php

class Factura {
    public int $id;
    public string $estado;
    public int $ambiente;
    public int $tipoEmision;
    public string $claveAcceso;
    public string $fechaAutorizacion;
    public string $codDoc;
    public string $estab;
    public string $ptoEmi;
    public string $secuencial;
    public string $numeroComprobante;
    public string $fechaEmision;
    public string $moneda;

    // Datos de la empresa
    public int $empresaId;
    public string $ruc;
    public string $razonSocial;
    public ?string $nombreComercial;
    public string $dirMatriz;
    public string $dirEstablecimiento;
    public string $obligadoContabilidad;
    public ?string $logoUrl;

    // Datos del cliente
    public int $clienteId;
    public string $tipoIdentificacionComprador;
    public string $identificacionComprador;
    public string $razonSocialComprador;
    public ?string $direccionComprador;
    public ?string $correoComprador;
    public ?string $telefonoComprador;

    // Totales
    public float $totalSinImpuestos;
    public float $totalDescuento;
    public float $subtotalIva;
    public float $valorIva;
    public float $subtotalCero;
    public float $propina;
    public float $importeTotal;

    // detalles y pagos
    /** @var array<int, array<string, mixed>> */
    public array $detalles = [];

    /** @var array<int, array<string, mixed>> */
    public array $pagos = [];

    /** @var array<int, array<string, mixed>> */
    public array $infoAdicional = [];

    public function toArray(): array {
        return [
            'id' => $this->id,
            'estado' => $this->estado,
            'ambiente' => $this->ambiente,
            'tipoEmision' => $this->tipoEmision,
            'claveAcceso' => $this->claveAcceso,
            'fechaAutorizacion' => $this->fechaAutorizacion,
            'codDoc' => $this->codDoc,
            'estab' => $this->estab,
            'ptoEmi' => $this->ptoEmi,
            'secuencial' => $this->secuencial,
            'numeroComprobante' => $this->numeroComprobante,
            'fechaEmision' => $this->fechaEmision,
            'moneda' => $this->moneda,
            'empresa' => [
                'id' => $this->empresaId,
                'ruc' => $this->ruc,
                'razonSocial' => $this->razonSocial,
                'nombreComercial' => $this->nombreComercial,
                'dirMatriz' => $this->dirMatriz,
                'dirEstablecimiento' => $this->dirEstablecimiento,
                'obligadoContabilidad' => $this->obligadoContabilidad,
                'logoUrl' => $this->logoUrl,
            ],
            'comprador' => [
                'id' => $this->clienteId,
                'tipoIdentificacion' => $this->tipoIdentificacionComprador,
                'identificacion' => $this->identificacionComprador,
                'razonSocial' => $this->razonSocialComprador,
                'direccion' => $this->direccionComprador,
                'correo' => $this->correoComprador,
                'telefono' => $this->telefonoComprador,
            ],
            'totales' => [
                'totalSinImpuestos' => $this->totalSinImpuestos,
                'totalDescuento' => $this->totalDescuento,
                'subtotalIva' => $this->subtotalIva,
                'valorIva' => $this->valorIva,
                'subtotalCero' => $this->subtotalCero,
                'propina' => $this->propina,
                'importeTotal' => $this->importeTotal,
            ],
            'detalles' => $this->detalles,
            'pagos' => $this->pagos,
            'infoAdicional' => $this->infoAdicional,
        ];
    }
}
