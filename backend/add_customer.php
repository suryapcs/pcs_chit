<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include "db.php";
include "jwt.php";

/* ===== TOKEN CHECK ===== */
$headers = getallheaders();
if (!isset($headers['Authorization'])) {
    echo json_encode(["status" => false, "message" => "Token missing"]);
    exit;
}

$token = str_replace("Bearer ", "", $headers['Authorization']);
$userData = verifyJWT($token);

if (!$userData) {
    echo json_encode(["status" => false, "message" => "Invalid token"]);
    exit;
}

/* ===== INPUT ===== */
$data = json_decode(file_get_contents("php://input"), true);

$customer_name = $data['customer_name'] ?? '';
$phone = $data['phone'] ?? '';
$aadhar = $data['aadhar'] ?? '';
$address = $data['address'] ?? '';

if (!$customer_name || !$phone || !$aadhar || !$address) {
    echo json_encode(["status" => false, "message" => "All fields required"]);
    exit;
}

/* ===== INSERT ===== */
$sql = "INSERT INTO customers (customer_name, phone, aadhar, address)
        VALUES (?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ssss", $customer_name, $phone, $aadhar, $address);

if ($stmt->execute()) {
    echo json_encode(["status" => true, "message" => "Customer added"]);
} else {
    echo json_encode(["status" => false, "message" => "Insert failed"]);
}
