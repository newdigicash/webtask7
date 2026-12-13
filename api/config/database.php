<?php
class Database {
    // configuracion
    private string $host = "db";
    private string $base = "clientesdb";
    private string $usuario = "root";
    private string $clave = "pass1234";
    private ?PDO $conexion = null;

    public function conectar(): ?PDO {
        $this->conexion = null;

        try {
            $param = "mysql:host=" . $this->host . ";dbname=" . $this->base . ";charset=utf8mb4";
            $this->conexion = new PDO($param, $this->usuario, $this->clave);

            // para depurar
            $this->conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conexion->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            $this->conexion->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
        } catch(PDOException $excepcion) {
            error_log("Error de conexion: " . $excepcion->getMessage());
            return null;
        }

        return $this->conexion;
    }
}
