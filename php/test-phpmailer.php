<?php
require_once __DIR__ . '/../PHPMailer-7.1.1/src/Exception.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$mail = new PHPMailer(true);

try {
    $gmailUser = 'jermaintelan12@gmail.com';
    $gmailPass = 'qezw wzyd cgbs pfpx';

    if (empty($gmailUser) || empty($gmailPass)) {
        throw new RuntimeException('Gmail credentials are not configured.');
    }

    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = $gmailUser;
    $mail->Password   = $gmailPass;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;
    $mail->CharSet    = 'UTF-8';

    $mail->setFrom($gmailUser, 'Barangay');
    $mail->addAddress($gmailUser);

    $mail->isHTML(true);
    $mail->Subject = 'Test Email';
    $mail->Body    = 'This is a test email from PHPMailer!';

    if ($mail->send()) {
        echo "✓ Success! Email sent!";
    } else {
        echo "✗ Failed: " . $mail->ErrorInfo;
    }
} catch (Exception $e) {
    echo "✗ Exception: " . $e->getMessage();
} catch (Throwable $e) {
    echo "✗ Error: " . $e->getMessage();
}
?>