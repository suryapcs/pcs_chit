<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include "db.php";
include "jwt.php";

// ===== TOKEN VERIFY =====
$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? '';

if (!$authHeader) {
    echo json_encode(["status" => false, "message" => "Authorization header missing"]);
    exit;
}

$token = str_replace("Bearer ", "", $authHeader);
$userData = verifyJWT($token);

if (!$userData) {
    echo json_encode(["status" => false, "message" => "Invalid or expired token"]);
    exit;
}

// ===== FETCH SINGLE SCHEME =====
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    echo json_encode(["status" => false, "message" => "Invalid scheme id"]);
    exit;
}

$query = "SELECT id, scheme_name, chit_amount, chit_period, duration, duration_amount, created_at 
          FROM schemes WHERE id = $id LIMIT 1";

$result = $conn->query($query);
$scheme = $result->fetch_assoc();

echo json_encode([
    "status" => true,
    "data" => $scheme // single object
]);
