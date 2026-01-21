<?php
$conn = new mysqli("localhost", "root", "", "chit_fund");

if ($conn->connect_error) {
    die("DB Connection Failed");
}
?>
