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

/* AUTH */
$headers = getallheaders();
$auth = $headers['Authorization'] ?? "";

$token = str_replace("Bearer ", "", $auth);
$user = verifyJWT($token);
if (!$user) exit(json_encode(["status"=>false,"message"=>"Invalid token"]));

$cs_id = intval($_GET['id'] ?? 0);
if ($cs_id <= 0) exit(json_encode(["status"=>false,"message"=>"Invalid ID"]));

$sql = "
  SELECT id, emi_no, emi_date, amount, paid_amount, payment_method, status
  FROM emi_schedule
  WHERE customer_scheme_id = $cs_id
  ORDER BY emi_no
";

$result = $conn->query($sql);

$emis = [];
$running_total = 0;

while ($row = $result->fetch_assoc()) {
    $paid = $row['paid_amount'] ?? 0;

    // Add previous EMI paid amounts to current EMI
    $running_total += $paid;
    $row['amount_with_previous'] = $row['amount'] + $running_total;

    $emis[] = $row;
}

echo json_encode([
  "status" => true,
  "data" => $emis
]);
