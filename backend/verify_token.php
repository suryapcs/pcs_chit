<?php
function verifyJWT($jwt, $secret = "CHIT_SECRET_KEY") {
    $parts = explode('.', $jwt);
    if (count($parts) !== 3) return false;

    [$header, $payload, $signature] = $parts;

    $validSignature = base64UrlEncode(
        hash_hmac('sha256', "$header.$payload", $secret, true)
    );

    if ($signature !== $validSignature) return false;

    $data = json_decode(base64_decode($payload), true);

    if ($data['exp'] < time()) return false;

    return $data;
}
?>
