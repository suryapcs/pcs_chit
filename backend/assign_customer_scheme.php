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

/* ===== AUTH ===== */
$headers = getallheaders();
$auth = $headers['Authorization'] ?? "";

$token = str_replace("Bearer ", "", $auth);
$user = verifyJWT($token);
if (!$user) {
    echo json_encode(["status"=>false,"message"=>"Invalid token"]);
    exit;
}

/* ===== INPUT ===== */
$data = json_decode(file_get_contents("php://input"), true);

$scheme_id   = intval($data['scheme_id']);
$customer_id = intval($data['customer_id']);

/* ===== GET SCHEME ===== */
$schemeQ = $conn->prepare("
    SELECT id, chit_amount, duration, duration_amount 
    FROM schemes WHERE id = ?
");
$schemeQ->bind_param("i", $scheme_id);
$schemeQ->execute();
$scheme = $schemeQ->get_result()->fetch_assoc();

if (!$scheme) {
    echo json_encode(["status"=>false,"message"=>"Scheme not found"]);
    exit;
}

/* ===== INSERT CUSTOMER SCHEME ===== */
$stmt = $conn->prepare("
    INSERT INTO customer_schemes
    (customer_id, scheme_id, chit_id, chit_amount, duration, emi_amount, start_date)
    VALUES (?, ?, ?, ?, ?, ?, CURDATE())
");

$stmt->bind_param(
    "iiidid",
    $customer_id,
    $scheme_id,
    $scheme['id'],
    $scheme['chit_amount'],
    $scheme['duration'],
    $scheme['duration_amount']
);

if (!$stmt->execute()) {
    echo json_encode([
        "status"=>false,
        "message"=>"Insert failed",
        "error"=>$stmt->error
    ]);
    exit;
}

$cs_id = $stmt->insert_id;

/* ===== EMI GENERATION ===== */
$start_date = date('Y-m-d');

for ($i = 1; $i <= $scheme['duration']; $i++) {
    $emi_date = date('Y-m-d', strtotime("+$i day", strtotime($start_date)));

    $conn->query("
        INSERT INTO emi_schedule
        (customer_scheme_id, emi_no, emi_date, amount, status)
        VALUES ($cs_id, $i, '$emi_date', {$scheme['duration_amount']}, 'Pending')
    ");
}

/* ===== SUCCESS ===== */
echo json_encode([
    "status" => true,
    "message" => "Customer assigned successfully",
    "customer_scheme_id" => $cs_id
]);
