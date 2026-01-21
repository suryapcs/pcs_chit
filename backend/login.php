<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization"); // <-- important
header("Content-Type: application/json");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include "db.php";
include "jwt.php";


$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'] ?? '';
$password = $data['password'] ?? '';

if (!$email || !$password) {
    echo json_encode(["status" => false, "message" => "Email & Password required"]);
    exit;
}

$stmt = $conn->prepare("SELECT * FROM users WHERE email=?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($user = $result->fetch_assoc()) {

    if (password_verify($password, $user['password'])) {

        $payload = [
            "user_id" => $user['id'],
            "email"   => $user['email'],
            "time"    => time(),
            "exp"     => time() + (60 * 60) // 1 hour
        ];

        $token = generateJWT($payload);

        echo json_encode([
            "status" => true,
            "message" => "Login success",
            "token" => $token
        ]);
    } else {
        echo json_encode(["status" => false, "message" => "Invalid password"]);
    }

} else {
    echo json_encode(["status" => false, "message" => "User not found"]);
}
