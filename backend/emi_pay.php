<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

/* 🔥 CORS HEADERS */
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

/* 🔥 PREFLIGHT HANDLE */
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include "db.php";
include "jwt.php";

/* AUTH */
$headers = getallheaders();
$auth = $headers['Authorization'] ?? "";

$token = str_replace("Bearer ", "", $auth);
$user = verifyJWT($token);
if (!$user) {
    echo json_encode(["status"=>false,"message"=>"Invalid token"]);
    exit();
}

/* INPUT */
$data = json_decode(file_get_contents("php://input"), true);

$emi_id = intval($data['emi_id'] ?? 0);
$amount = floatval($data['amount'] ?? 0);

if ($emi_id <= 0 || $amount <= 0) {
    echo json_encode(["status"=>false,"message"=>"Invalid data"]);
    exit();
}

/* UPDATE PAYMENT */
$sql = "
  UPDATE emi_schedule
  SET 
    paid_amount = paid_amount + $amount,
    payment_method = 'Cash',
    status = IF(paid_amount + $amount >= amount, 'PAID', 'PENDING')
  WHERE id = $emi_id
";

if ($conn->query($sql)) {
    echo json_encode(["status"=>true]);
} else {
    echo json_encode([
      "status"=>false,
      "message"=>$conn->error
    ]);
}
