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
$auth = $headers['Authorization'] ?? '';

if (!$auth) {
    echo json_encode(["status" => false, "message" => "Token missing"]);
    exit;
}

$token = str_replace("Bearer ", "", $auth);
$user = verifyJWT($token);

if (!$user) {
    echo json_encode(["status" => false, "message" => "Invalid token"]);
    exit;
}

/* ===== QUERY ===== */
$query = "
SELECT 
  c.id AS customer_id,
  c.customer_name,
  c.phone,
  GROUP_CONCAT(
    CONCAT(cs.id, ':', s.scheme_name)
    SEPARATOR '|'
  ) AS schemes
FROM customers c
LEFT JOIN customer_schemes cs ON cs.customer_id = c.id
LEFT JOIN schemes s ON s.id = cs.scheme_id
GROUP BY c.id
ORDER BY c.id DESC
";

$result = $conn->query($query);

$data = [];

while ($row = $result->fetch_assoc()) {
  $schemes = [];

  if ($row['schemes']) {
    foreach (explode('|', $row['schemes']) as $s) {
      [$csId, $schemeName] = explode(':', $s);
      $schemes[] = [
        "customer_scheme_id" => $csId,
        "scheme_name" => $schemeName
      ];
    }
  }

  $data[] = [
    "customer_id" => $row['customer_id'],
    "customer_name" => $row['customer_name'],
    "phone" => $row['phone'],
    "schemes" => $schemes
  ];
}

echo json_encode([
  "status" => true,
  "data" => $data
]);
