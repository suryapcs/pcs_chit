<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

// Preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include "db.php";
include "jwt.php";   // 🔐 JWT include

/* ===== TOKEN VERIFY ===== */
$headers = getallheaders();

if (!isset($headers['Authorization'])) {
    echo json_encode([
        "status" => false,
        "message" => "Token missing"
    ]);
    exit;
}

$token = str_replace("Bearer ", "", $headers['Authorization']);
$userData = verifyJWT($token);

if (!$userData) {
    echo json_encode([
        "status" => false,
        "message" => "Invalid or expired token"
    ]);
    exit;
}

/* ===== FETCH CUSTOMERS ===== */
$query = "SELECT 
            id,
            customer_name,
            phone,
            aadhar,
            address,
            created_at
          FROM customers
          ORDER BY id DESC";

$result = $conn->query($query);

$customers = [];

while ($row = $result->fetch_assoc()) {
    $customers[] = $row;
}

echo json_encode([
    "status" => true,
    "user"   => $userData,   // optional (debug/remove later)
    "data"   => $customers
]);
