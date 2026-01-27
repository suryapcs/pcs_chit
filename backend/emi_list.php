<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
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

$cs_id = intval($_GET['id'] ?? 0);
if ($cs_id <= 0) {
    echo json_encode(["status"=>false,"message"=>"Invalid ID"]);
    exit;
}

/* ===== EMI LIST ===== */
$emis = [];
$carryForward = 0;

$sql = "
  SELECT id, emi_no, emi_date, amount, paid_amount, payment_method, status
  FROM emi_schedule
  WHERE customer_scheme_id = $cs_id
  ORDER BY emi_no
";

$result = $conn->query($sql);

while ($row = $result->fetch_assoc()) {

    $paid = floatval($row['paid_amount'] ?? 0);
    $currentAmount = floatval($row['amount']);

    // 👇 ADD PREVIOUS PENDING
    $totalPayable = $currentAmount + $carryForward;

    // 👇 CALCULATE NEW PENDING
    $pending = $totalPayable - $paid;
    if ($pending < 0) $pending = 0;

    // 👇 UPDATE carry forward
    $carryForward = $pending;

    $row['total_amount'] = $totalPayable;
    $row['pending_amount'] = $pending;

    $emis[] = $row;
}


/* ===== TOP INFO ===== */
$infoQ = $conn->query("
  SELECT 
    c.customer_name AS name,
    c.id AS member_id,
    cs.chit_id,
    cs.chit_amount,
    s.scheme_name AS scheme,
    cs.duration AS emi_period,
    cs.emi_amount,
    cs.id AS customer_scheme_id
  FROM customer_schemes cs
  JOIN customers c ON c.id = cs.customer_id
  JOIN schemes s ON s.id = cs.scheme_id
  WHERE cs.id = $cs_id
");

$info = $infoQ->fetch_assoc();

/* ===== RESPONSE ===== */
echo json_encode([
  "status" => true,
  "data" => [
    "info" => $info,
    "emis" => $emis
  ]
]);
