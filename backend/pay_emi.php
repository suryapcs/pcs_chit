<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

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
if (!$user) exit(json_encode(["status"=>false,"message"=>"Invalid token"]));

$data = json_decode(file_get_contents("php://input"), true);

$emi_id = intval($data['emi_id'] ?? 0);
$paid_amount = floatval($data['paid_amount'] ?? 0);

if ($emi_id <= 0 || $paid_amount <= 0) {
    exit(json_encode(["status"=>false,"message"=>"Invalid data"]));
}

/* UPDATE EMI */
$stmt = $conn->prepare("
    UPDATE emi_schedule 
    SET paid_amount = COALESCE(paid_amount,0) + ?, 
        status = CASE WHEN COALESCE(paid_amount,0) + ? >= amount THEN 'Paid' ELSE 'Partial' END
    WHERE id = ?
");
$stmt->bind_param("dii", $paid_amount, $paid_amount, $emi_id);

if ($stmt->execute()) {
    echo json_encode(["status"=>true,"message"=>"Payment recorded"]);
} else {
    echo json_encode(["status"=>false,"message"=>"Payment failed"]);
}
?>
