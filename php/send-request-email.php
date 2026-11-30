<?php
require_once __DIR__ . '/../PHPMailer-7.1.1/src/Exception.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer-7.1.1/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

function getMailerInstance() {
    $gmailUser = BARANGAY_GMAIL_ACCOUNT;
    $gmailPass = BARANGAY_GMAIL_APP_PASSWORD;

    if (empty($gmailUser) || empty($gmailPass)) {
        throw new RuntimeException('Gmail credentials are not configured in config.php');
    }

    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = $gmailUser;
    $mail->Password   = $gmailPass;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;
    $mail->CharSet    = 'UTF-8';
    $mail->setFrom($gmailUser, 'Barangay San Rafael I - Document Portal');
    return $mail;
}

function buildPickupQrImageUrl($trackingId, $pickupQrToken) {
    if (empty($pickupQrToken)) return '';

    $payload = 'SMART-BARANGAY|PICKUP|' . $trackingId . '|' . $pickupQrToken;
    return 'https://quickchart.io/qr?size=240&margin=2&text=' . rawurlencode($payload);
}

/**
 * EMAIL 1: Initial Request Acknowledgement Receipt (Auto-sent on submit)
 */
function sendRequestSubmittedReceipt($toEmail, $recipientName, $docName, $trackingId) {
    if (empty($toEmail)) return false;

    try {
        $mail = getMailerInstance();
        $mail->addAddress($toEmail, $recipientName);
        $mail->isHTML(true);

        $mail->Subject = "📋 Request Received: [$trackingId] - " . $docName;

        $mail->Body = "
        <!DOCTYPE html>
        <html>
        <head><meta charset='UTF-8'></head>
        <body style='font-family: Segoe UI, Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px;'>
            <div style='max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); border-top: 6px solid #555555;'>
                <div style='background-color: #555555; color: #ffffff; padding: 25px; text-align: center;'>
                    <h2 style='margin: 0; font-size: 22px;'>🏛️ Barangay San Rafael I</h2>
                    <p style='margin: 5px 0 0 0; opacity: 0.95; font-size: 14px;'>Document Request Acknowledgement Receipt</p>
                </div>
                
                <div style='padding: 30px; color: #2d3748; line-height: 1.6;'>
                    <p style='font-size: 15px;'>Dear <strong>" . htmlspecialchars($recipientName) . "</strong>,</p>
                    
                    <p>We have successfully received your request for <strong>" . htmlspecialchars($docName) . "</strong>.</p>

                    <div style='background: #ebf8ff; border: 1.5px solid #bee3f8; padding: 20px; border-radius: 8px; margin: 20px 0;'>
                        <p style='margin: 0 0 8px 0; color: #2b6cb0; font-weight: bold; font-size: 14px;'>YOUR OFFICIAL TRACKING CODE:</p>
                        <div style='font-size: 24px; font-weight: 800; color: #2c5282; letter-spacing: 1px; margin-bottom: 8px;'>" . htmlspecialchars($trackingId) . "</div>
                        <p style='margin: 0; font-size: 13px; color: #4a5568;'>Status: <span style='background: #feebc8; color: #744210; padding: 2px 8px; border-radius: 10px; font-weight: bold;'>PENDING VERIFICATION</span></p>
                    </div>

                    <p>Our Barangay Staff will verify your records and process your request shortly. You will receive an email once approved.</p>

                    <div style='text-align: center; margin-top: 25px;'>
                        <a href='http://localhost/Smart%20Barangay/php/service.php?service=track&ref=" . urlencode($trackingId) . "' style='background-color: #555555; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;'>Track Status Online</a>
                    </div>
                </div>

                <div style='background-color: #f7fafc; text-align: center; padding: 15px; font-size: 12px; color: #a0aec0;'>
                    Barangay San Rafael I Portal &bull; San Jose del Monte, Bulacan
                </div>
            </div>
        </body>
        </html>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send submission receipt to $toEmail: " . $e->getMessage());
        return false;
    }
}

/**
 * EMAIL 2: GREEN APPROVAL EMAIL (Sent when Staff Accepts / Updates Request)
 */
function sendRequestAcceptedNotification($toEmail, $recipientName, $docName, $trackingId, $status, $pickupDate = null, $remarks = null, $pickupQrToken = null) {
    if (empty($toEmail)) return false;

    try {
        $mail = getMailerInstance();
        $mail->addAddress($toEmail, $recipientName);
        $mail->isHTML(true);

        $statusTitle = ucfirst(str_replace('_', ' ', $status));
        
        // Dynamic status header based on actual status
        $statusEmojis = [
            'pending' => '⏳',
            'processing' => '⚙️',
            'ready_for_pickup' => '📦',
            'completed' => '✅',
            'approved' => '✅',
            'rejected' => '❌',
            'on_hold' => '⏸️'
        ];
        $statusEmoji = $statusEmojis[$status] ?? '📋';
        
        $headerTexts = [
            'pending' => '📋 YOUR REQUEST IS PENDING',
            'processing' => '⚙️ YOUR REQUEST IS BEING PROCESSED',
            'ready_for_pickup' => '📦 YOUR DOCUMENT IS READY TO PICK UP',
            'completed' => '✅ YOUR REQUEST IS COMPLETE',
            'approved' => '✅ YOUR REQUEST HAS BEEN APPROVED',
            'rejected' => '❌ YOUR REQUEST COULD NOT BE PROCESSED',
            'on_hold' => '⏸️ YOUR REQUEST IS ON HOLD'
        ];
        $headerText = $headerTexts[$status] ?? '✅ REQUEST STATUS UPDATE';
        
        $subjectPrefixes = [
            'pending' => '⏳ Pending',
            'processing' => '⚙️ Processing',
            'ready_for_pickup' => '📦 Ready to Pick Up',
            'completed' => '✅ Complete',
            'approved' => '✅ Approved',
            'rejected' => '❌ Rejected',
            'on_hold' => '⏸️ On Hold'
        ];
        $subjectPrefix = $subjectPrefixes[$status] ?? '📋 Update';
        
        $mail->Subject = "$subjectPrefix: [$trackingId] - " . $docName;

        $pickupText = !empty($pickupDate) ? date('F d, Y', strtotime($pickupDate)) : 'Available during office hours (Mon-Fri, 8AM-5PM)';
        $remarksText = !empty($remarks) ? htmlspecialchars($remarks) : 'Please bring 1 Valid Government-issued ID and your Request Tracking ID upon document pickup at the Barangay Hall.';
        $pickupQrUrl = buildPickupQrImageUrl($trackingId, $pickupQrToken);
        $pickupQrHtml = '';

        if ($status === 'ready_for_pickup' && $pickupQrUrl !== '') {
            $pickupQrHtml = "<div style='background:#f7fafc;border:2px dashed #38a169;padding:20px;border-radius:10px;margin:22px 0;text-align:center;'>
                <p style='margin:0 0 10px;color:#276749;font-weight:bold;'>PICKUP VALIDATION QR CODE</p>
                <img src='" . htmlspecialchars($pickupQrUrl, ENT_QUOTES, 'UTF-8') . "' alt='Pickup QR Code' width='240' height='240' style='display:block;margin:0 auto;max-width:100%;'>
                <p style='margin:10px 0 0;color:#4a5568;font-size:13px;'>Present this QR code to Barangay Staff. It can be used once to confirm pickup.</p>
            </div>";
        }

        $mail->Body = "
        <!DOCTYPE html>
        <html>
        <head><meta charset='UTF-8'></head>
        <body style='font-family: Segoe UI, Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px;'>
            <div style='max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(40,167,69,0.15); border-top: 8px solid #28a745;'>
                
                <!-- GREEN HEADER -->
                <div style='background-color: #28a745; color: #ffffff; padding: 28px; text-align: center;'>
                    <h1 style='margin: 0; font-size: 24px; font-weight: bold;'>$headerText</h1>
                    <p style='margin: 6px 0 0 0; opacity: 0.95; font-size: 14px;'>Barangay San Rafael I Document Services</p>
                </div>
                
                <div style='padding: 30px; color: #2d3748; line-height: 1.6;'>
                    <p style='font-size: 16px;'>Hello <strong>" . htmlspecialchars($recipientName) . "</strong>,</p>
                    
                    <p>Good news! Your document request for <strong>" . htmlspecialchars($docName) . "</strong> has been officially approved and processed by our Barangay Staff.</p>

                    <!-- GREEN DETAILS CARD -->
                    <div style='background: #f0fff4; border: 2px solid #c6f6d5; padding: 20px; border-radius: 10px; margin: 22px 0;'>
                        <p style='margin: 0 0 8px 0; color: #276749; font-size: 14px;'><strong>Tracking Reference ID:</strong> <span style='font-size: 20px; font-weight: 800; color: #22543d; letter-spacing: 0.5px;'>" . htmlspecialchars($trackingId) . "</span></p>
                        <p style='margin: 0 0 8px 0; color: #276749; font-size: 14px;'><strong>Status:</strong> <span style='background: #38a169; color: white; padding: 3px 10px; border-radius: 12px; font-weight: bold; font-size: 12px; text-transform: uppercase;'>" . strtoupper($statusTitle) . "</span></p>
                        <p style='margin: 0; color: #276749; font-size: 14px;'><strong>Pickup Schedule:</strong> <strong style='color: #1a202c; font-size: 15px;'>" . htmlspecialchars($pickupText) . "</strong></p>
                    </div>

                    {$pickupQrHtml}

                    <!-- INSTRUCTIONS BOX WITH VALID ID REMINDER -->
                    <div style='background: #f5f5f5; border-left: 5px solid #555555; padding: 16px 20px; margin: 22px 0; border-radius: 6px;'>
                        <strong style='color: #c05621; font-size: 15px; display: block; margin-bottom: 6px;'>📋 Staff Instructions for Applicant:</strong>
                        <p style='margin: 0; color: #2d3748; font-size: 14px; font-weight: 600; line-height: 1.5;'>" . nl2br($remarksText) . "</p>
                    </div>

                    <p style='font-size: 14px; color: #4a5568;'>Please make sure to bring <strong>1 Valid Government-issued ID</strong> when picking up your document at the Barangay Hall.</p>

                    <!-- GREEN BUTTON -->
                    <div style='text-align: center; margin-top: 30px;'>
                        <a href='http://localhost/Smart%20Barangay/php/service.php?service=track&ref=" . urlencode($trackingId) . "' style='background-color: #28a745; color: white; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 15px; font-weight: bold; display: inline-block; box-shadow: 0 4px 10px rgba(40,167,69,0.3);'>View Pickup Ticket Online</a>
                    </div>
                </div>

                <div style='background-color: #f7fafc; text-align: center; padding: 16px; font-size: 12px; color: #a0aec0; border-top: 1px solid #edf2f7;'>
                    Barangay San Rafael I Portal &bull; San Jose del Monte, Bulacan
                </div>
            </div>
        </body>
        </html>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send accepted email to $toEmail: " . $e->getMessage());
        return false;
    }
}

function sendRequestPickedUpNotification($toEmail, $recipientName, $docName, $trackingId, $pickedUpAt = null) {
    if (empty($toEmail)) return false;

    try {
        $mail = getMailerInstance();
        $mail->addAddress($toEmail, $recipientName);
        $mail->isHTML(true);
        $mail->Subject = "✅ Document Picked Up: [$trackingId] - " . $docName;

        $pickedUpText = !empty($pickedUpAt) ? date('F d, Y h:i A', strtotime($pickedUpAt)) : date('F d, Y h:i A');
        $mail->Body = "
        <!DOCTYPE html>
        <html><head><meta charset='UTF-8'></head>
        <body style='font-family:Segoe UI,Arial,sans-serif;background:#f4f6f9;margin:0;padding:20px;'>
            <div style='max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border-top:8px solid #28a745;'>
                <div style='background:#28a745;color:#fff;padding:28px;text-align:center;'>
                    <h1 style='margin:0;font-size:24px;'>✅ DOCUMENT PICKED UP</h1>
                    <p style='margin:6px 0 0;font-size:14px;'>Barangay San Rafael I Document Services</p>
                </div>
                <div style='padding:30px;color:#2d3748;line-height:1.6;'>
                    <p style='font-size:16px;'>Hello <strong>" . htmlspecialchars($recipientName) . "</strong>,</p>
                    <p>Your request for <strong>" . htmlspecialchars($docName) . "</strong> was successfully validated by Barangay Staff using the pickup QR code.</p>
                    <div style='background:#f0fff4;border:2px solid #c6f6d5;padding:20px;border-radius:10px;margin:22px 0;'>
                        <p style='margin:0 0 8px;color:#276749;'><strong>Tracking Reference ID:</strong> " . htmlspecialchars($trackingId) . "</p>
                        <p style='margin:0;color:#276749;'><strong>Status:</strong> PICKED UP</p>
                        <p style='margin:8px 0 0;color:#276749;'><strong>Validated:</strong> " . htmlspecialchars($pickedUpText) . "</p>
                    </div>
                    <p style='font-size:14px;color:#4a5568;'>This document request is now closed. Please keep this email for your records.</p>
                </div>
                <div style='background:#f7fafc;text-align:center;padding:16px;font-size:12px;color:#a0aec0;'>Barangay San Rafael I Portal &bull; San Jose del Monte, Bulacan</div>
            </div>
        </body></html>";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send pickup email to $toEmail: " . $e->getMessage());
        return false;
    }
}

/**
 * EMAIL 3: RED DECLINE EMAIL (Sent when Staff Declines / Rejects Request)
 */
function sendRequestDeclinedNotification($toEmail, $recipientName, $docName, $trackingId, $declineReason) {
    if (empty($toEmail)) return false;

    try {
        $mail = getMailerInstance();
        $mail->addAddress($toEmail, $recipientName);
        $mail->isHTML(true);

        $mail->Subject = "⚠️ Request Declined: [$trackingId] - " . $docName;

        $reasonText = !empty($declineReason) ? htmlspecialchars($declineReason) : 'Incomplete requirements or unverified information.';

        $mail->Body = "
        <!DOCTYPE html>
        <html>
        <head><meta charset='UTF-8'></head>
        <body style='font-family: Segoe UI, Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px;'>
            <div style='max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(220,53,69,0.15); border-top: 8px solid #dc3545;'>
                
                <!-- RED HEADER -->
                <div style='background-color: #dc3545; color: #ffffff; padding: 28px; text-align: center;'>
                    <h1 style='margin: 0; font-size: 24px; font-weight: bold;'>⚠️ DOCUMENT REQUEST DECLINED</h1>
                    <p style='margin: 6px 0 0 0; opacity: 0.95; font-size: 14px;'>Barangay San Rafael I Document Services</p>
                </div>
                
                <div style='padding: 30px; color: #2d3748; line-height: 1.6;'>
                    <p style='font-size: 16px;'>Dear <strong>" . htmlspecialchars($recipientName) . "</strong>,</p>
                    
                    <p>We regret to inform you that your request for <strong>" . htmlspecialchars($docName) . "</strong> (Tracking ID: <strong style='color: #dc3545;'>" . htmlspecialchars($trackingId) . "</strong>) could not be approved by the Barangay Staff at this time.</p>

                    <!-- RED REASON CALLOUT BOX -->
                    <div style='background: #fff5f5; border: 2px solid #feb2b2; padding: 20px; border-radius: 10px; margin: 22px 0;'>
                        <h4 style='color: #9b2c2c; margin: 0 0 8px 0; font-size: 15px;'>❌ Problem Identified / Reason for Rejection:</h4>
                        <p style='margin: 0; color: #742a2a; font-size: 15px; line-height: 1.5; font-weight: 700;'>" . nl2br($reasonText) . "</p>
                    </div>

                    <p style='font-size: 14px;'><strong>What you can do to resolve this:</strong></p>
                    <ul style='color: #4a5568; font-size: 14px; padding-left: 20px;'>
                        <li>Double-check that your uploaded ID attachment is clear and valid.</li>
                        <li>Log into your account portal and submit a new request with the required documentation.</li>
                        <li>Visit the Barangay Hall Office if you have questions regarding your record.</li>
                    </ul>

                    <!-- RED BUTTON -->
                    <div style='text-align: center; margin-top: 30px;'>
                        <a href='http://localhost/Smart%20Barangay/php/service.php?service=request' style='background-color: #dc3545; color: white; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 15px; font-weight: bold; display: inline-block; box-shadow: 0 4px 10px rgba(220,53,69,0.3);'>Re-Submit Request Online</a>
                    </div>
                </div>

                <div style='background-color: #f7fafc; text-align: center; padding: 16px; font-size: 12px; color: #a0aec0; border-top: 1px solid #edf2f7;'>
                    Barangay San Rafael I Portal &bull; San Jose del Monte, Bulacan
                </div>
            </div>
        </body>
        </html>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send declined email to $toEmail: " . $e->getMessage());
        return false;
    }
}

/**
 * EMAIL 4: Admin Registration Approval Request (Sent to Admin: bimo.admin@gmail.com)
 */
function sendAdminRegistrationApprovalAlert($adminEmail, $residentData) {
    if (empty($adminEmail)) $adminEmail = 'bimo.admin@gmail.com';

    try {
        $mail = getMailerInstance();
        $mail->addAddress($adminEmail, 'Barangay Admin');
        $mail->isHTML(true);

        $resName = trim(($residentData['firstName'] ?? '') . ' ' . ($residentData['lastName'] ?? ''));
        $resEmail = $residentData['email'] ?? '';
        $resPhone = $residentData['mobilePhone'] ?? '';

        $mail->Subject = "🔔 New Registration Pending Approval: " . $resName;

        $mail->Body = "
        <!DOCTYPE html>
        <html>
        <head><meta charset='UTF-8'></head>
        <body style='font-family: Segoe UI, Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px;'>
            <div style='max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); border-top: 6px solid #555555;'>
                <div style='background-color: #1a2530; color: #ffffff; padding: 25px; text-align: center;'>
                    <h2 style='margin: 0; font-size: 22px;'>🔔 New Resident Registration Request</h2>
                    <p style='margin: 5px 0 0 0; color: #555555; font-size: 14px;'>Admin Approval Required</p>
                </div>
                
                <div style='padding: 30px; color: #2d3748; line-height: 1.6;'>
                    <p style='font-size: 15px;'>Hello Admin,</p>
                    
                    <p>A new resident has verified their email address and submitted a registration approval request:</p>

                    <div style='background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px; margin: 20px 0; font-size: 14px;'>
                        <p style='margin: 0 0 6px 0;'><strong>Resident Name:</strong> " . htmlspecialchars($resName) . "</p>
                        <p style='margin: 0 0 6px 0;'><strong>Email Address:</strong> " . htmlspecialchars($resEmail) . "</p>
                        <p style='margin: 0 0 6px 0;'><strong>Mobile Phone:</strong> " . htmlspecialchars($resPhone) . "</p>
                        <p style='margin: 0 0 6px 0;'><strong>Address:</strong> " . htmlspecialchars($residentData['street'] ?? '') . ", " . htmlspecialchars($residentData['puroks'] ?? '') . "</p>
                        <p style='margin: 0;'><strong>ID Number:</strong> " . htmlspecialchars($residentData['idType'] ?? '') . " - " . htmlspecialchars($residentData['idNumber'] ?? '') . "</p>
                    </div>

                    <p>Please log in to the Staff Portal to approve or decline this resident registration account.</p>

                    <div style='text-align: center; margin-top: 30px;'>
                        <a href='http://localhost/Smart%20Barangay/staff/' style='background-color: #555555; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;'>Open Staff Admin Portal</a>
                    </div>
                </div>

                <div style='background-color: #f7fafc; text-align: center; padding: 15px; font-size: 12px; color: #a0aec0;'>
                    Barangay San Rafael I Portal &bull; Administration Notice
                </div>
            </div>
        </body>
        </html>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send admin registration alert: " . $e->getMessage());
        return false;
    }
}

/**
 * EMAIL 5: Resident Registration Approved Notification (Sent to Resident when Admin approves account)
 */
function sendResidentAccountApprovedNotification($toEmail, $recipientName) {
    if (empty($toEmail)) return false;

    try {
        $mail = getMailerInstance();
        $mail->addAddress($toEmail, $recipientName);
        $mail->isHTML(true);

        $mail->Subject = "🎉 Registration Approved! Welcome to Barangay San Rafael I Portal";

        $mail->Body = "
        <!DOCTYPE html>
        <html>
        <head><meta charset='UTF-8'></head>
        <body style='font-family: Segoe UI, Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px;'>
            <div style='max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); border-top: 6px solid #28a745;'>
                <div style='background-color: #28a745; color: #ffffff; padding: 25px; text-align: center;'>
                    <h2 style='margin: 0; font-size: 22px;'>🎉 Account Approved!</h2>
                    <p style='margin: 5px 0 0 0; opacity: 0.95; font-size: 14px;'>Barangay San Rafael I Online Portal</p>
                </div>
                
                <div style='padding: 30px; color: #2d3748; line-height: 1.6;'>
                    <p style='font-size: 15px;'>Welcome, <strong>" . htmlspecialchars($recipientName) . "</strong>!</p>
                    
                    <p>Your resident registration account has been reviewed and officially <strong>APPROVED</strong> by the Barangay Administration.</p>

                    <div style='background: #f0fff4; border: 1.5px solid #c6f6d5; padding: 15px; border-radius: 8px; margin: 20px 0;'>
                        <p style='margin: 0; color: #276749; font-weight: bold;'>You can now log in using your registered email address and password to request clearances, certificates, and track your transactions online.</p>
                    </div>

                    <div style='text-align: center; margin-top: 30px;'>
                        <a href='http://localhost/Smart%20Barangay/landing.html#login' style='background-color: #555555; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;'>Log In Now</a>
                    </div>
                </div>

                <div style='background-color: #f7fafc; text-align: center; padding: 15px; font-size: 12px; color: #a0aec0;'>
                    Barangay San Rafael I Portal &bull; San Jose del Monte, Bulacan
                </div>
            </div>
        </body>
        </html>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send approval email to $toEmail: " . $e->getMessage());
        return false;
    }
}

/**
 * EMAIL 6: Admin 2FA Security OTP Code Email
 */
function sendAdminOTPCodeEmail($toEmail, $recipientName, $otpCode, $type = 'login') {
    if (empty($toEmail)) return false;

    try {
        $mail = getMailerInstance();
        $mail->addAddress($toEmail, $recipientName);
        $mail->isHTML(true);

        $purposeText = ($type === 'registration') ? 'Admin Account Registration' : 'Staff Portal Login 2FA';
        $mail->Subject = "🔐 Security Verification Code [$otpCode] - Barangay Staff Portal";

        $mail->Body = "
        <!DOCTYPE html>
        <html>
        <head><meta charset='UTF-8'></head>
        <body style='font-family: Segoe UI, Arial, sans-serif; background-color: #1a2530; margin: 0; padding: 20px;'>
            <div style='max-width: 550px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.3); border-top: 6px solid #555555;'>
                <div style='background-color: #1a2530; color: #ffffff; padding: 25px; text-align: center; border-bottom: 2px solid #555555;'>
                    <h2 style='margin: 0; font-size: 22px; color: #555555;'>🏛️ Barangay Staff Portal</h2>
                    <p style='margin: 5px 0 0 0; color: #e2e8f0; font-size: 13px;'>Secure Admin Verification Code</p>
                </div>
                
                <div style='padding: 30px; color: #2d3748; line-height: 1.6;'>
                    <p style='font-size: 15px;'>Hello <strong>" . htmlspecialchars($recipientName) . "</strong>,</p>
                    
                    <p>You have requested a verification code for <strong>$purposeText</strong>.</p>

                    <div style='background: #f5f5f5; border: 2px dashed #555555; padding: 20px; border-radius: 10px; margin: 25px 0; text-align: center;'>
                        <span style='font-size: 12px; font-weight: bold; color: #c05621; text-transform: uppercase; letter-spacing: 1px;'>Your 6-Digit Verification OTP:</span>
                        <div style='font-size: 36px; font-weight: 900; color: #555555; letter-spacing: 10px; margin-top: 8px; font-family: monospace;'>" . htmlspecialchars($otpCode) . "</div>
                        <p style='margin: 8px 0 0 0; font-size: 12px; color: #718096;'>This code is valid for <strong>10 minutes</strong>. Do not share this code with anyone.</p>
                    </div>

                    <p style='font-size: 13px; color: #718096;'>If you did not initiate this request, please contact the Barangay Administrator immediately.</p>
                </div>

                <div style='background-color: #f7fafc; text-align: center; padding: 15px; font-size: 12px; color: #a0aec0; border-top: 1px solid #edf2f7;'>
                    Barangay San Rafael I Portal &bull; Staff Security System
                </div>
            </div>
        </body>
        </html>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send admin OTP to $toEmail: " . $e->getMessage());
        return false;
    }
}

/**
 * EMAIL 7: Resident Password Reset Security OTP Email
 */
function sendPasswordResetOTPEmail($toEmail, $recipientName, $otpCode) {
    if (empty($toEmail)) return false;

    try {
        $mail = getMailerInstance();
        $mail->addAddress($toEmail, $recipientName);
        $mail->isHTML(true);

        $mail->Subject = "🔑 Password Reset Verification Code [$otpCode] - Barangay San Rafael I";

        $mail->Body = "
        <!DOCTYPE html>
        <html>
        <head><meta charset='UTF-8'></head>
        <body style='font-family: Segoe UI, Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px;'>
            <div style='max-width: 550px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 8px 25px rgba(0,0,0,0.08); border-top: 6px solid #555555;'>
                <div style='background-color: #555555; color: #ffffff; padding: 25px; text-align: center;'>
                    <h2 style='margin: 0; font-size: 22px;'>🔑 Password Reset Request</h2>
                    <p style='margin: 5px 0 0 0; opacity: 0.95; font-size: 13px;'>Barangay San Rafael I Resident Portal</p>
                </div>
                
                <div style='padding: 30px; color: #2d3748; line-height: 1.6;'>
                    <p style='font-size: 15px;'>Hello <strong>" . htmlspecialchars($recipientName) . "</strong>,</p>
                    
                    <p>We received a request to reset the password for your resident account. Please use the verification code below to authorize this password change:</p>

                    <div style='background: #f5f5f5; border: 2px dashed #555555; padding: 20px; border-radius: 10px; margin: 25px 0; text-align: center;'>
                        <span style='font-size: 12px; font-weight: bold; color: #c05621; text-transform: uppercase; letter-spacing: 1px;'>Password Reset Verification Code:</span>
                        <div style='font-size: 36px; font-weight: 900; color: #555555; letter-spacing: 10px; margin-top: 8px; font-family: monospace;'>" . htmlspecialchars($otpCode) . "</div>
                        <p style='margin: 8px 0 0 0; font-size: 12px; color: #718096;'>This code is valid for <strong>15 minutes</strong>. If you did not request a password reset, please ignore this email.</p>
                    </div>

                    <p style='font-size: 13px; color: #718096;'>For security reasons, never share this code with anyone, including Barangay personnel.</p>
                </div>

                <div style='background-color: #f7fafc; text-align: center; padding: 15px; font-size: 12px; color: #a0aec0; border-top: 1px solid #edf2f7;'>
                    Barangay San Rafael I Portal &bull; Account Security
                </div>
            </div>
        </body>
        </html>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Failed to send password reset OTP to $toEmail: " . $e->getMessage());
        return false;
    }
}
?>
