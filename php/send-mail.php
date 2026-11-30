<?php

require '../PHPMailer-7.1.1/src/Exception.php';
require '../PHPMailer-7.1.1/src/PHPMailer.php';
require '../PHPMailer-7.1.1/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

function sendVerificationEmail($toEmail, $verificationCode) {

    $mail = new PHPMailer(true);

    try {

        // SMTP SERVER SETTINGS

        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;

        // Your active sender Gmail
        $mail->Username   = 'jermaintelan12@gmail.com';

        // Gmail app password
        $mail->Password   = 'qezw wzyd cgbs pfpx';

        if (empty($mail->Username) || empty($mail->Password)) {
            throw new RuntimeException('Gmail credentials are not configured.');
        }

        // Gmail SMTP - STARTTLS
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;


        // EMAIL RECIPIENT

        $mail->setFrom(
            $mail->Username,
            'Barangay Services'
        );

        $mail->addAddress($toEmail);


        // EMAIL CONTENT

        $mail->isHTML(true);

        $mail->Subject = 'Barangay Services - Verification Code';

        $mail->Body = "
        <html>
        <head>
            <style>
                body {
                    font-family: Arial, sans-serif;
                }

                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }

                .header {
                    background-color: #555555;
                    color: white;
                    padding: 20px;
                    text-align: center;
                    border-radius: 5px;
                }

                .content {
                    background-color: #f5f5f5;
                    padding: 20px;
                    margin-top: 20px;
                }

                .code {
                    background-color: white;
                    padding: 20px;
                    text-align: center;
                    font-size: 36px;
                    font-weight: bold;
                    color: #555555;
                    letter-spacing: 8px;
                    margin: 20px 0;
                    border: 2px solid #555555;
                    border-radius: 5px;
                }

                .footer {
                    text-align: center;
                    color: #666;
                    font-size: 12px;
                    padding: 20px;
                    margin-top: 20px;
                }
            </style>
        </head>

        <body>

            <div class='container'>

                <div class='header'>
                    <h1>Barangay Services</h1>
                    <p>Email Verification</p>
                </div>

                <div class='content'>

                    <p>Hello,</p>

                    <p>
                        Thank you for registering with Barangay Services.
                        Please use the verification code below to complete
                        your registration:
                    </p>

                    <div class='code'>
                        $verificationCode
                    </div>

                    <p>
                        <strong>
                            This code will expire in 10 minutes.
                        </strong>
                    </p>

                    <p>
                        If you didn't request this code,
                        please ignore this email.
                    </p>

                </div>

                <div class='footer'>
                    <p>
                        &copy; 2026 Barangay Services.
                        All rights reserved.
                    </p>
                </div>

            </div>

        </body>
        </html>
        ";

        $mail->AltBody =
            "Your verification code is: $verificationCode. " .
            "This code will expire in 10 minutes.";


        // SEND EMAIL

        $mail->send();

        return true;

    } catch (Exception $e) {

        error_log(
            'Mail Error: ' . $mail->ErrorInfo
        );

        return false;
    }
}
?>