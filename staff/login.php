<?php
session_name('SMART_BARANGAY_STAFF');
require_once __DIR__ . '/../php/config.php';
if (isset($_SESSION['staff_id'])) {
    header('Location: index.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Secure Admin Login - Smart Barangay</title>
    <link rel="icon" type="image/jpeg" href="../images/logo.jpg">
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        body {
            background: linear-gradient(135deg, #1a2530 0%, #2c3e50 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 20px;
        }

        .login-card {
            background: #ffffff;
            width: 100%;
            max-width: 440px;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 12px 35px rgba(0,0,0,0.3);
            border-top: 6px solid #555555;
            text-align: center;
        }

        .login-header h2 {
            color: #1a2530;
            margin-bottom: 6px;
            font-size: 1.6rem;
        }

        .login-header p {
            color: #718096;
            font-size: 0.9rem;
            margin-bottom: 25px;
        }

        .form-group {
            margin-bottom: 20px;
            text-align: left;
        }

        .form-group label {
            display: block;
            font-size: 0.88rem;
            font-weight: 600;
            color: #4a5568;
            margin-bottom: 6px;
        }

        .form-group input {
            width: 100%;
            padding: 12px 14px;
            border: 1.5px solid #cbd5e0;
            border-radius: 6px;
            font-size: 0.95rem;
            transition: all 0.2s ease;
        }

        .form-group input:focus {
            outline: none;
            border-color: #555555;
            box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.12);
        }

        .otp-input {
            letter-spacing: 8px;
            font-size: 1.5rem !important;
            text-align: center;
            font-family: monospace;
            font-weight: 800;
            color: #555555;
        }

        .btn-primary {
            background: #555555;
            color: #ffffff;
            border: none;
            padding: 12px 24px;
            font-size: 1rem;
            font-weight: 700;
            border-radius: 6px;
            cursor: pointer;
            width: 100%;
            transition: all 0.2s ease;
        }

        .btn-primary:hover {
            background: #424242;
            transform: translateY(-1px);
        }

        .alert-box {
            padding: 12px 15px;
            border-radius: 6px;
            margin-bottom: 20px;
            font-size: 0.88rem;
            text-align: left;
            line-height: 1.4;
        }

        .alert-error {
            background: #fed7d7;
            color: #9b2c2c;
            border: 1px solid #feb2b2;
        }

        .alert-success {
            background: #c6f6d5;
            color: #22543d;
            border: 1px solid #9ae6b4;
        }

        .flow-step-badge {
            display: inline-block;
            background: #edf2f7;
            color: #4a5568;
            font-size: 0.75rem;
            font-weight: 700;
            padding: 3px 10px;
            border-radius: 12px;
            margin-bottom: 15px;
            text-transform: uppercase;
        }

        .back-home {
            display: inline-block;
            margin-top: 20px;
            color: #555555;
            text-decoration: none;
            font-size: 0.88rem;
            font-weight: 600;
        }

        .back-home:hover {
            text-decoration: underline;
        }

        @media (max-width: 480px) {
            body {
                padding: 12px;
            }

            .login-card {
                padding: 28px 20px;
                border-radius: 10px;
            }

            .login-header h2 {
                font-size: 1.35rem;
            }

            .otp-input {
                letter-spacing: 5px;
            }
        }
    </style>
</head>
<body>

    <div class="login-card">
        <div class="login-header">
            <h2>🔐 Secure Admin Login</h2>
            <p>Barangay San Rafael I Staff Portal</p>
        </div>

        <div id="alertContainer"></div>

        <!-- STEP 1: EMAIL IDENTIFICATION -->
        <div id="step1Container">
            <span class="flow-step-badge">Step 1: Admin Email Authentication</span>
            <form id="step1Form">
                <input type="hidden" name="action" value="request_admin_login_otp">
                <div class="form-group">
                    <label for="adminEmailInput">Registered Admin/Staff Email *</label>
                    <input type="email" id="adminEmailInput" name="email" required placeholder="e.g. sample.admin@gmail.com or sample.staff@gmail.com">
                </div>
                <button type="submit" class="btn-primary" id="btnRequestOtp">Send Security Verification Code 📧</button>
            </form>
        </div>

        <!-- STEP 2: OTP VERIFICATION & PASSWORD -->
        <div id="step2Container" style="display: none;">
            <span class="flow-step-badge" style="background:#feebc8; color:#744210;">Step 2: Enter Verification OTP & Password</span>
            
            <p style="font-size: 0.88rem; color: #4a5568; margin-bottom: 18px;">
                A 6-digit verification code has been sent to: <strong id="targetEmailDisplay" style="color:#555555;"></strong>
            </p>

            <form id="step2Form">
                <input type="hidden" name="action" value="verify_admin_login_otp">
                <input type="hidden" id="step2Email" name="email" value="">

                <div class="form-group">
                    <label for="otpCodeInput">6-Digit Verification Code (OTP) *</label>
                    <input type="text" id="otpCodeInput" name="code" class="otp-input" required maxlength="6" placeholder="000000" autocomplete="off">
                </div>

                <div class="form-group">
                    <label for="adminPasswordInput">Admin Password *</label>
                    <input type="password" id="adminPasswordInput" name="password" required placeholder="••••••••">
                </div>

                <button type="submit" class="btn-primary" id="btnVerifyLogin">Verify Code & Log In 🔓</button>
            </form>

            <div style="margin-top: 15px; font-size: 0.82rem;">
                <a href="#" onclick="resetToStep1(); return false;" style="color:#718096; text-decoration:underline;">Change Email</a> &bull; 
                <a href="#" onclick="resendCode(); return false;" style="color:#555555; text-decoration:underline;">Resend Code</a>
            </div>
        </div>

        <p style="font-size:0.78rem; color:#a0aec0; margin-top:25px; border-top: 1px solid #eee; padding-top: 15px;">
            Seed Accounts:<br>
            Master Admin: <strong>sample.admin@gmail.com</strong> <br>
            Staff: <strong>sample.staff@gmail.com</strong>
        </p>

        <a href="../landing.html" class="back-home">← Back to Resident Portal</a>
    </div>

    <script>
    function showAlert(msg, type = 'error') {
        const container = document.getElementById('alertContainer');
        container.innerHTML = `<div class="alert-box alert-${type}">${msg}</div>`;
    }

    function clearAlert() {
        document.getElementById('alertContainer').innerHTML = '';
    }

    // STEP 1 HANDLER: REQUEST OTP CODE
    document.getElementById('step1Form').addEventListener('submit', function(e) {
        e.preventDefault();
        clearAlert();

        const btn = document.getElementById('btnRequestOtp');
        btn.disabled = true;
        btn.textContent = 'Verifying Email & Sending Code... ⏳';

        const formData = new FormData(this);
        fetch('php/staff-api.php', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                document.getElementById('step2Email').value = data.email;
                document.getElementById('targetEmailDisplay').textContent = data.email;
                document.getElementById('step1Container').style.display = 'none';
                document.getElementById('step2Container').style.display = 'block';
                showAlert(data.message, 'success');
            } else {
                showAlert(data.message, 'error');
            }
        })
        .catch(err => {
            console.error(err);
            showAlert('Connection error. Please try again.', 'error');
        })
        .finally(() => {
            btn.disabled = false;
            btn.textContent = 'Send Security Verification Code 📧';
        });
    });

    // STEP 2 HANDLER: VERIFY OTP & PASSWORD
    document.getElementById('step2Form').addEventListener('submit', function(e) {
        e.preventDefault();
        clearAlert();

        const btn = document.getElementById('btnVerifyLogin');
        btn.disabled = true;
        btn.textContent = 'Verifying Credentials... ⏳';

        const formData = new FormData(this);
        fetch('php/staff-api.php', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                showAlert(data.message, 'success');
                setTimeout(() => {
                    window.location.href = 'index.php';
                }, 800);
            } else {
                showAlert(data.message, 'error');
                btn.disabled = false;
                btn.textContent = 'Verify Code & Log In 🔓';
            }
        })
        .catch(err => {
            console.error(err);
            showAlert('Verification failed. Please try again.', 'error');
            btn.disabled = false;
            btn.textContent = 'Verify Code & Log In 🔓';
        });
    });

    function resetToStep1() {
        clearAlert();
        document.getElementById('step2Container').style.display = 'none';
        document.getElementById('step1Container').style.display = 'block';
    }

    function resendCode() {
        const email = document.getElementById('step2Email').value;
        if (!email) return resetToStep1();

        showAlert('Resending verification code... ⏳', 'success');
        const formData = new FormData();
        formData.append('action', 'request_admin_login_otp');
        formData.append('email', email);

        fetch('php/staff-api.php', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            showAlert(data.message, data.success ? 'success' : 'error');
        });
    }
    </script>
</body>
</html>

