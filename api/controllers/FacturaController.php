<?php

require_once __DIR__ . '/../models/FacturaModel.php';

class FacturaController {
    private FacturaModel $model;

    public function __construct() {
        $this->model = new FacturaModel();
    }

    public function index(): void {
        $facturas = $this->model->listarFacturas();
        $this->responderJson(200, ['data' => $facturas]);
    }

    public function showRide(int $id): void {
        if ($id <= 0) {
            $this->responderJson(400, ['error' => 'Codigo de factura incorrecto.']);
            return;
        }

        $ride = $this->model->obtenerRidePorId($id);

        if ($ride === null) {
            $this->responderJson(404, ['error' => 'Factura no encontrada.']);
            return;
        }

        $this->responderJson(200, ['data' => $ride->toArray()]);
    }

    /**
     * @param array<string, mixed> $payload
     */
    private function responderJson(int $statusCode, array $payload): void {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    }
}
