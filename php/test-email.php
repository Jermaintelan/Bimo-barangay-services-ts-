<?php

require_once __DIR__ . '/../PHPMailer-7.1.1/src/Exception.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

echo "<h2>Testing Gmail SMTP...</h2>";

$mail = new PHPMailer(true);

try {

    // SMTP
    $mail->isSMTP();

    // Show SMTP conversation
    $mail->SMTPDebug = 2;
    $mail->Debugoutput = 'html';

    $gmailUser = 'jermaintelan12@gmail.com';
    $gmailPass = 'qezw wzyd cgbs pfpx';

    if (empty($gmailUser) || empty($gmailPass)) {
        throw new RuntimeException('Gmail credentials are not configured.');
    }

    // Gmail
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;

    $mail->Username = $gmailUser;
    $mail->Password = $gmailPass;

    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    // Sender
    $mail->setFrom(
        $gmailUser,
        'Barangay Services'
    );

    // CHANGE THIS TO YOUR TEST EMAIL
    $mail->addAddress('YOUR_EMAIL@gmail.com');

    // Email
    $mail->isHTML(true);
    $mail->Subject = 'Barangay SMTP Test';

    $mail->Body = '
        <h1>Barangay Services</h1>
        <p>This is a test email.</p>
        <p>SMTP is working correctly.</p>
    ';

    $mail->AltBody = 'Barangay SMTP test email.';

    // Send
    $mail->send();

    echo "<h2 style='color:green;'>EMAIL SENT SUCCESSFULLY</h2>";

} catch (Exception $e) {

    echo "<h2 style='color:red;'>EMAIL FAILED</h2>";

    echo "<h3>PHPMailer Error:</h3>";
    echo "<pre>";
    echo htmlspecialchars($mail->ErrorInfo);
    echo "</pre>";

    echo "<h3>Exception:</h3>";
    echo "<pre>";
    echo htmlspecialchars($e->getMessage());
    echo "</pre>";
}

?>