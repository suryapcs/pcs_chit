<?php
$secret_key = "CHIT_SECRET_KEY";

function generateJWT($payload) {
    $header = base64_encode(json_encode(["alg"=>"HS256","typ"=>"JWT"]));
    $payload = base64_encode(json_encode($payload));
    $signature = hash_hmac("sha256", "$header.$payload", "CHIT_SECRET_KEY", true);
    $signature = base64_encode($signature);

    return "$header.$payload.$signature";
}

function verifyJWT($token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return false;

    $payload = json_decode(base64_decode($parts[1]), true);
    return $payload;
}
