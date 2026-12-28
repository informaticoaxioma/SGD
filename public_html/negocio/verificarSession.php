<?php

// Indica si la sesión sigue activa. Lo consulta pa/funcionesJS/controlSession.js.
// Solo se renueva si el navegador informa actividad real del usuario (POST renovar=1).
// En otro caso read_and_close lee sin renovar, para que esta consulta no impida que expire.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$activa = false;
if (!empty($_COOKIE[session_name()])) {
    $renovar = ($_POST['renovar'] ?? '') === '1';
    session_start($renovar ? [] : ['read_and_close' => true]);
    $activa = isset($_SESSION['usuario']);
    if ($renovar) {
        session_write_close();
    }
}

echo json_encode(['activa' => $activa]);
