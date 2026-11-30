<?php

require_once __DIR__ . '/../PHPMailer-7.1.1/src/Exception.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;


function sendVerificationEmail($toEmail, $verificationCode)
{
    $mail = new PHPMailer(true);

    try {

        // SMTP SETTINGS
        $mail->isSMTP();

        // Enable debugging temporarily
        $mail->SMTPDebug = SMTP::DEBUG_SERVER;

        $mail->Debugoutput = function ($str, $level) {
            error_log("PHPMailer [$level]: $str");
        };

        $mail->Host = 'smtp.gmail.com';

        $mail->SMTPAuth = true;

$mail->Username = defined('BARANGAY_GMAIL_ACCOUNT') ? BARANGAY_GMAIL_ACCOUNT : 'bimo.admin@gmail.com';

        // Use a fresh Google App Password for the active barangay Gmail account.
        $mail->Password = defined('BARANGAY_GMAIL_APP_PASSWORD') ? BARANGAY_GMAIL_APP_PASSWORD : 'qvzq plas raii hili';

        if (empty($mail->Password) || strpos($mail->Password, 'PASTE_') !== false) {
            throw new RuntimeException('Gmail app password is not configured. Generate a fresh Google App Password and set BARANGAY_GMAIL_APP_PASSWORD.');
        }

        // Gmail STARTTLS
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;

        $mail->Port = 587;

        $mail->CharSet = 'UTF-8';


        // SENDER
        $mail->setFrom(
            'bimo.admin@gmail.com',
            'Barangay Services'
        );


        // RECIPIENT
        $mail->addAddress($toEmail);


        // EMAIL CONTENT
        $mail->isHTML(true);

        $mail->Subject =
            'Barangay Services - Verification Code';


        $mail->Body = "
        <!DOCTYPE html>

        <html>

        <body style='
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
            padding: 20px;
        '>

            <div style='
                max-width: 600px;
                margin: auto;
                background: white;
                padding: 30px;
                border-radius: 10px;
            '>

                <div style='
                    background-color: #555555;
                    color: white;
                    padding: 20px;
                    text-align: center;
                    border-radius: 8px;
                '>

                    <h1>Barangay Services</h1>

                    <p>Email Verification</p>

                </div>


                <div style='padding: 25px 0;'>

                    <p>Hello,</p>

                    <p>
                        Thank you for registering with
                        Barangay Services.
                    </p>

                    <p>
                        Please use the verification code below:
                    </p>


                    <div style='
                        background-color: #f5f5f5;
                        padding: 20px;
                        text-align: center;
                        font-size: 36px;
                        font-weight: bold;
                        color: #555555;
                        letter-spacing: 8px;
                        margin: 20px 0;
                        border: 2px solid #555555;
                        border-radius: 8px;
                    '>

                        $verificationCode

                    </div>


                    <p>
                        <strong>
                            This code will expire in 10 minutes.
                        </strong>
                    </p>


                    <p>
                        If you did not request this code,
                        please ignore this email.
                    </p>

                </div>


                <div style='
                    text-align: center;
                    color: #666;
                    font-size: 12px;
                '>

                    &copy; 2026 Barangay Services.
                    All rights reserved.

                </div>

            </div>

        </body>

        </html>
        ";


        $mail->AltBody =
            "Your Barangay Services verification code is: "
            . $verificationCode
            . ". This code expires in 10 minutes.";


        // SEND EMAIL
        $mail->send();

        error_log(
            "PHPMailer SUCCESS: Email sent to $toEmail"
        );

        return true;

    } catch (Exception $e) {

        error_log(
            "PHPMailer ERROR: " .
            $mail->ErrorInfo
        );

        error_log(
            "PHPMailer EXCEPTION: " .
            $e->getMessage()
        );

        return false;
    }
}

?>