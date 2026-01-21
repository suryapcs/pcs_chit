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

$scheme_id = $data['scheme_id'];
$customer_id = $data['customer_id'];

/* GET SCHEME DETAILS */
$scheme = $conn->query("SELECT duration, duration_amount, type FROM schemes WHERE id=$scheme_id")->fetch_assoc();

/* INSERT CUSTOMER SCHEME */
$stmt = $conn->prepare("INSERT INTO customer_schemes (scheme_id, customer_id, start_date) VALUES (?, ?, CURDATE())");
$stmt->bind_param("ii", $scheme_id, $customer_id);
$stmt->execute();

$cs_id = $stmt->insert_id;

/* GENERATE EMI BASED ON SCHEME TYPE */
$start_date = date('Y-m-d');
for ($i = 1; $i <= $scheme['duration']; $i++) {
    if ($scheme['type'] === 'daily') {
        $emi_date = date('Y-m-d', strtotime("+$i day", strtotime($start_date)));
    } elseif ($scheme['type'] === 'weekly') {
        $emi_date = date('Y-m-d', strtotime("+$i week", strtotime($start_date)));
    } else { // monthly by default
        $emi_date = date('Y-m-d', strtotime("+$i month", strtotime($start_date)));
    }

    $conn->query("
        INSERT INTO emi_schedule
        (customer_scheme_id, emi_no, emi_date, amount, status)
        VALUES ($cs_id, $i, '$emi_date', {$scheme['duration_amount']}, 'Pending')
    ");
}

echo json_encode([
    "status" => true,
    "customer_scheme_id" => $cs_id
]);
?>
