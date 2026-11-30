<?php
session_name('SMART_BARANGAY_STAFF');
require_once __DIR__ . '/../php/config.php';
if (!isset($_SESSION['staff_id'])) {
    header('Location: login.php');
    exit;
}

$staffName = $_SESSION['staff_name'] ?? 'Staff Officer';
$staffRole = $_SESSION['staff_role'] ?? 'staff';
$isMasterAdmin = $staffRole === 'admin';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Barangay Staff Portal - Smart Barangay</title>
    <link rel="icon" type="image/jpeg" href="../images/logo.jpg">
    <style>
        :root {
            --primary-navy: #1a2530;
            --primary-orange: #555555;
            --dark-orange: #424242;
            --bg-light: #f4f6f9;
            --text-dark: #2d3748;
            --border-color: #e2e8f0;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        body {
            background-color: var(--bg-light);
            color: var(--text-dark);
            min-height: 100vh;
        }

        /* LOGIN SCREEN STYLES */
        .login-wrapper {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 20px;
            background: linear-gradient(135deg, #1a2530 0%, #2c3e50 100%);
        }

        .login-card {
            background: #ffffff;
            width: 100%;
            max-width: 420px;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.25);
            border-top: 6px solid var(--primary-orange);
            text-align: center;
        }

        .login-header h2 {
            color: var(--primary-navy);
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

        .form-group input, .form-group select, .form-group textarea {
            width: 100%;
            padding: 11px 14px;
            border: 1.5px solid var(--border-color);
            border-radius: 6px;
            font-size: 0.95rem;
            transition: all 0.2s ease;
        }

        .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
            outline: none;
            border-color: var(--primary-orange);
            box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.12);
        }

        .btn-primary {
            background: var(--primary-orange);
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
            background: var(--dark-orange);
            transform: translateY(-1px);
        }

        /* STAFF DASHBOARD STYLES */
        .staff-nav {
            background: var(--primary-navy);
            color: white;
            padding: 15px 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        .staff-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 1.25rem;
            font-weight: 700;
            color: white;
        }

        .staff-user-badge {
            display: flex;
            align-items: center;
            gap: 15px;
            font-size: 0.92rem;
        }

        .btn-logout {
            background: transparent;
            border: 1px solid #e53e3e;
            color: #fc8181;
            padding: 6px 14px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.85rem;
            font-weight: 600;
            transition: all 0.2s;
        }

        .btn-logout:hover {
            background: #e53e3e;
            color: white;
        }

        .dashboard-container {
            max-width: 1280px;
            margin: 30px auto;
            padding: 0 20px;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            border-left: 5px solid var(--primary-orange);
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        }

        .stat-card.green { border-left-color: #38a169; }
        .stat-card.blue { border-left-color: #3182ce; }
        .stat-card.red { border-left-color: #e53e3e; }

        .stat-title { font-size: 0.82rem; color: #718096; text-transform: uppercase; font-weight: 700; }
        .stat-value { font-size: 1.8rem; font-weight: 800; color: var(--text-dark); margin-top: 5px; }

        /* TABS */
        .tab-menu {
            display: flex;
            gap: 10px;
            border-bottom: 2px solid var(--border-color);
            margin-bottom: 25px;
            flex-wrap: wrap;
        }

        .tab-btn {
            padding: 12px 20px;
            font-size: 0.95rem;
            font-weight: 700;
            color: #718096;
            background: transparent;
            border: none;
            border-bottom: 3px solid transparent;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .tab-btn:hover { color: var(--primary-orange); }
        .tab-btn.active {
            color: var(--primary-orange);
            border-bottom-color: var(--primary-orange);
        }

        .tab-content { display: none; }
        .tab-content.active { display: block; }

        /* TABLES & CARDS */
        .content-card {
            background: white;
            border-radius: 10px;
            padding: 25px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.04);
            margin-bottom: 25px;
        }

        #tab-announcements .content-card {
            border: 1px solid var(--border-color);
            border-radius: 8px;
            box-shadow: 0 4px 16px rgba(26, 37, 48, 0.06);
        }

        .announcement-admin-toolbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            padding-bottom: 16px;
            margin-bottom: 18px;
            border-bottom: 1px solid var(--border-color);
        }

        .announcement-admin-toolbar h3 {
            color: var(--primary-navy);
            font-size: 1.1rem;
            margin: 0;
        }

        .announcement-publish-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 42px;
            padding: 10px 16px;
            border: 1px solid var(--primary-navy);
            border-radius: 6px;
            background: var(--primary-navy);
            color: #fff;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.2s ease, transform 0.2s ease;
        }

        .announcement-publish-button:hover {
            background: #34495e;
            transform: translateY(-1px);
        }

        #tab-announcements .data-table th {
            background: #eef2f5;
            color: var(--primary-navy);
        }

        .filter-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }

        .status-filter-group { display: flex; gap: 8px; flex-wrap: wrap; }
        .btn-filter {
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 0.85rem;
            font-weight: 600;
            border: 1px solid var(--border-color);
            background: white;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-filter.active {
            background: var(--primary-navy);
            color: white;
            border-color: var(--primary-navy);
        }

        .search-input {
            padding: 8px 14px;
            border: 1.5px solid var(--border-color);
            border-radius: 6px;
            font-size: 0.9rem;
            min-width: 250px;
        }

        .data-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
        }

        .data-table th, .data-table td {
            padding: 12px 15px;
            text-align: left;
            border-bottom: 1px solid var(--border-color);
        }

        .data-table th {
            background: #f8fafc;
            color: #4a5568;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 0.78rem;
        }

        .badge-status {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 12px;
            font-size: 0.78rem;
            font-weight: 700;
            text-transform: uppercase;
        }

        .badge-pending { background: #feebc8; color: #744210; }
        .badge-processing { background: #ebf8ff; color: #2b6cb0; }
        .badge-ready { background: #c6f6d5; color: #22543d; }
        .badge-completed { background: #e2e8f0; color: #2d3748; }
        .badge-rejected { background: #fed7d7; color: #9b2c2c; }
        .badge-active { background: #c6f6d5; color: #22543d; }
        .badge-disabled { background: #fed7d7; color: #9b2c2c; }

        .btn-action {
            padding: 5px 12px;
            font-size: 0.8rem;
            font-weight: 600;
            border-radius: 5px;
            border: 1px solid #cbd5e0;
            background: white;
            cursor: pointer;
            transition: all 0.2s;
            margin-right: 4px;
        }

        .btn-action:hover { background: #edf2f7; }
        .btn-action.btn-danger { color: #e53e3e; border-color: #feb2b2; }
        .btn-action.btn-danger:hover { background: #fff5f5; }
        .btn-action.btn-success { color: #2f855a; border-color: #9ae6b4; }
        .btn-action.btn-success:hover { background: #f0fff4; }

        /* MODAL STYLES */
        .modal-overlay {
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.5);
            z-index: 1000;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        .modal-body-card {
            background: white;
            width: 100%;
            max-width: 650px;
            max-height: 90vh;
            overflow-y: auto;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            position: relative;
        }

        .modal-close {
            position: absolute;
            top: 20px; right: 20px;
            font-size: 1.5rem;
            cursor: pointer;
            color: #a0aec0;
        }

        .modal-close:hover { color: #2d3748; }

        .decline-box {
            background: #fff5f5;
            border: 1.5px solid #feb2b2;
            padding: 15px;
            border-radius: 6px;
            margin-top: 15px;
            display: none;
        }

        .decline-box label { color: #9b2c2c; font-weight: 700; }

        .pickup-camera-orientation {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin-top: 10px;
            color: #4a5568;
            font-size: 0.85rem;
        }

        .pickup-camera-orientation button {
            border: 1px solid #cbd5e0;
            border-radius: 6px;
            padding: 7px 12px;
            background: #ffffff;
            color: #4a5568;
            cursor: pointer;
            font-weight: 600;
        }

        .pickup-camera-orientation button.active {
            background: #555555;
            border-color: #555555;
            color: #ffffff;
        }

        @media (max-width: 768px) {
            html,
            body {
                max-width: 100%;
                overflow-x: hidden;
            }

            .staff-nav {
                padding: 12px 15px;
                align-items: flex-start;
                gap: 12px;
                flex-wrap: wrap;
            }

            .staff-brand {
                font-size: 1rem;
                line-height: 1.3;
            }

            .staff-user-badge {
                width: 100%;
                justify-content: space-between;
                gap: 8px;
                font-size: 0.8rem;
            }

            .dashboard-container {
                margin: 15px auto;
                padding: 0 12px;
            }

            .stats-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 10px;
                margin-bottom: 18px;
            }

            .stat-card {
                padding: 14px 12px;
            }

            .stat-title {
                font-size: 0.68rem;
            }

            .stat-value {
                font-size: 1.4rem;
            }

            .tab-menu {
                gap: 5px;
                margin-bottom: 15px;
                overflow-x: auto;
                flex-wrap: nowrap;
                padding-bottom: 2px;
            }

            .tab-btn {
                flex: 0 0 auto;
                padding: 10px 12px;
                font-size: 0.8rem;
            }

            .content-card {
                padding: 15px;
                border-radius: 8px;
            }

            .filter-bar {
                align-items: stretch;
            }

            .status-filter-group {
                width: 100%;
            }

            .btn-filter {
                flex: 1 1 auto;
                min-height: 40px;
            }

            .search-input {
                width: 100%;
                min-width: 0;
                min-height: 42px;
            }

            .modal-overlay {
                align-items: flex-start;
                padding: 12px;
            }

            .modal-body-card {
                max-height: calc(100dvh - 24px);
                padding: 22px 16px;
                border-radius: 8px;
            }

            .modal-body-card .form-row {
                display: block !important;
            }

            .modal-body-card [style*="display:flex"] {
                flex-wrap: wrap;
            }

            .modal-body-card [style*="display:flex"] > button {
                min-width: 0;
                width: 100%;
            }

            #qr-reader {
                width: 100% !important;
            }

            .pickup-camera-orientation {
                flex-wrap: wrap;
            }

            .pickup-camera-orientation button {
                flex: 1;
                min-width: 100px;
            }
        }

        @media (max-width: 480px) {
            .stats-grid {
                grid-template-columns: 1fr 1fr;
            }

            .staff-user-badge span {
                max-width: 72%;
            }

            .btn-logout {
                padding: 7px 10px;
            }
        }
    </style>
</head>
<body>
    <!-- STAFF DASHBOARD INTERFACE -->
    <nav class="staff-nav">
        <div class="staff-brand">
            🏛️ Smart Barangay - Staff Administration
        </div>
        <div class="staff-user-badge">
            <span>Logged in as: <strong><?php echo htmlspecialchars($staffName); ?></strong> (<?php echo ucfirst($staffRole); ?>)</span>
            <button type="button" class="btn-logout" onclick="logoutStaff()">Logout</button>
        </div>
    </nav>

    <div class="dashboard-container">
        <!-- STATS BANNER -->
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-title">Total Requests</div>
                <div class="stat-value" id="statTotalRequests">0</div>
            </div>
            <div class="stat-card">
                <div class="stat-title">Pending Verification</div>
                <div class="stat-value" id="statPendingRequests">0</div>
            </div>
            <div class="stat-card green">
                <div class="stat-title">Ready / Picked Up</div>
                <div class="stat-value" id="statCompletedRequests">0</div>
            </div>
            <div class="stat-card blue">
                <div class="stat-title">Registered Residents</div>
                <div class="stat-value" id="statTotalUsers">0</div>
            </div>
        </div>

        <!-- DASHBOARD TAB MENU -->
        <div class="tab-menu">
            <button class="tab-btn active" onclick="switchTab('requests')">📥 Document Requests</button>
            <button class="tab-btn" onclick="switchTab('pickup-scanner')">📷 Scan Pickup QR</button>
            <button class="tab-btn" onclick="switchTab('documents')">⚙️ Document Pricing & Settings</button>
            <button class="tab-btn" onclick="switchTab('announcements')">📢 Announcements</button>
            <button class="tab-btn" onclick="switchTab('users')">👥 Resident Accounts</button>
            <?php if ($isMasterAdmin): ?>
                <button class="tab-btn" onclick="switchTab('admins')">🔒 Admin & Staff Accounts</button>
            <?php endif; ?>
        </div>

        <!-- TAB: PICKUP QR VALIDATION -->
        <div id="tab-pickup-scanner" class="tab-content">
            <div class="content-card">
                <h3 style="margin-bottom: 8px; color: var(--primary-navy);">📷 Validate Document Pickup</h3>
                <p style="color: #666; font-size: 0.9rem; margin-bottom: 18px;">Scan the resident's QR code or enter their Tracking ID to validate document pickup.</p>
                <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-bottom:18px;">
                    <button type="button" class="btn-primary" id="startQrCameraBtn" style="width:auto;">📷 Scan with Camera</button>
                    <label for="qrImageFile" class="btn-action" style="padding:12px 18px; cursor:pointer;">🖼️ Choose QR Image</label>
                    <input type="file" id="qrImageFile" accept="image/*" style="display:none;">
                </div>
                <div id="cameraPanel" style="display:none; max-width:560px; margin:0 auto 18px;">
                    <div id="qr-reader" style="width:100%;"></div>
                    <div class="pickup-camera-orientation" aria-label="Pickup camera orientation">
                        <span>Camera view:</span>
                        <button type="button" class="active" data-pickup-orientation="normal">Normal</button>
                        <button type="button" data-pickup-orientation="mirrored">Mirror</button>
                    </div>
                    <button type="button" class="btn-action" id="stopQrCameraBtn" style="width:100%; margin-top:10px;">Stop Camera</button>
                </div>
                <div id="qr-scan-result" style="display:none; padding:12px; border-radius:6px; margin-bottom:15px;"></div>
                <form id="manualQrForm" style="display:flex; gap:10px; max-width:700px; margin:0 auto;">
                    <input type="text" id="manualQrValue" placeholder="Enter Tracking ID or paste QR value" style="flex:1; padding:11px 14px; border:1.5px solid var(--border-color); border-radius:6px; font-size:0.95rem;">
                    <button type="submit" class="btn-primary" style="width:auto;">Validate Pickup</button>
                </form>
            </div>
        </div>

        <!-- TAB 1: DOCUMENT REQUESTS -->
        <div id="tab-requests" class="tab-content active">
            <div class="content-card">
                <div class="filter-bar">
                    <div class="status-filter-group">
                        <button class="btn-filter active" onclick="filterRequests('all', this)">All Requests</button>
                        <button class="btn-filter" onclick="filterRequests('pending', this)">Pending</button>
                        <button class="btn-filter" onclick="filterRequests('processing', this)">Processing</button>
                        <button class="btn-filter" onclick="filterRequests('ready_for_pickup', this)">Ready for Pickup</button>
                        <button class="btn-filter" onclick="filterRequests('picked_up', this)">Picked Up</button>
                        <button class="btn-filter" onclick="filterRequests('rejected', this)">Declined</button>
                    </div>
                    <input type="text" class="search-input" id="searchRequestsInput" placeholder="Search by Tracking ID, Name, Document..." onkeyup="fetchRequests()">
                </div>

                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Tracking ID</th>
                                <th>Applicant</th>
                                <th>Document Requested</th>
                                <th>Date Filed</th>
                                <th>Fee</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="requestsTableBody">
                            <tr><td colspan="7" style="text-align:center; color:#999; padding:20px;">Loading requests... ⏳</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- TAB 2: DOCUMENT PRICING & SETTINGS -->
        <div id="tab-documents" class="tab-content">
            <div class="content-card">
                <h3 style="margin-bottom: 15px; color: var(--primary-navy);">⚙️ Manage Document Types, Fees & Processing Times</h3>
                <p style="color: #666; font-size: 0.9rem; margin-bottom: 20px;">Updating document prices or estimated processing times here will instantly reflect on the resident document request form.</p>
                
                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Document Name</th>
                                <th>Fee / Price (₱)</th>
                                <th>Estimated Processing Time</th>
                                <th>Validity</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="docTypesTableBody">
                            <tr><td colspan="7" style="text-align:center; color:#999; padding:20px;">Loading document settings... ⏳</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- TAB 3: ANNOUNCEMENTS -->
        <div id="tab-announcements" class="tab-content">
            <div class="content-card">
                <div class="announcement-admin-toolbar">
                    <h3>Barangay Announcements</h3>
                    <button class="announcement-publish-button" onclick="openAnnouncementModal()">+ Publish Announcement</button>
                </div>

                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Title</th>
                                <th>Published By</th>
                                <th>Created Date</th>
                                <th>Updated Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="announcementsTableBody">
                            <tr><td colspan="6" style="text-align:center; color:#999; padding:20px;">Loading announcements... ⏳</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- TAB 4: RESIDENT ACCOUNTS -->
        <div id="tab-users" class="tab-content">
            <div class="content-card">
                <div class="filter-bar">
                    <h3 style="color: var(--primary-navy);">👥 Registered Resident Accounts</h3>
                    <input type="text" class="search-input" id="searchUsersInput" placeholder="Search by resident name, email, phone..." onkeyup="fetchUsers()">
                </div>

                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Full Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Address / Purok</th>
                                <th>Account Status</th>
                                <th>Profile / ID Images</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="usersTableBody">
                            <tr><td colspan="8" style="text-align:center; color:#999; padding:20px;">Loading resident accounts... ⏳</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- TAB 4: ADMIN & STAFF ACCOUNTS -->
        <div id="tab-admins" class="tab-content">
            <div class="content-card">
                <div class="filter-bar" style="justify-content: space-between;">
                    <h3 style="color: var(--primary-navy); margin: 0;">🔒 Registered Admin & Staff Accounts</h3>
                    <div>
                        <button class="btn-action" style="padding:10px 18px; font-weight:bold;" onclick="openChangeEmailModal()">Change Master Admin Email ✉️</button>
                        <button class="btn-action btn-success" style="background:#555555; border-color:#555555; padding:10px 18px; font-weight:bold; color:white;" onclick="openModal('registerAdminModal')">+ Register New Admin / Staff 👤</button>
                    </div>
                </div>

                <div style="overflow-x: auto;">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Full Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Last Login</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="adminsTableBody">
                            <tr><td colspan="7" style="text-align:center; color:#999; padding:20px;">Loading admin accounts... ⏳</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- MODAL: HANDLE REQUEST & SEND EMAIL -->
    <div class="modal-overlay" id="requestModal">
        <div class="modal-body-card">
            <span class="modal-close" onclick="closeModal('requestModal')">&times;</span>
            <h3 style="color: var(--primary-navy); margin-bottom: 15px;">📄 Handle Request & Send Notification</h3>

            <div id="requestModalDetails" style="background:#f8fafc; padding:15px; border-radius:6px; margin-bottom:20px; font-size:0.9rem;"></div>

            <form id="updateRequestForm">
                <input type="hidden" name="action" value="update_request_status">
                <input type="hidden" id="modalReqId" name="request_id" value="">

                <div class="form-group">
                    <label for="modalStatusSelect">Update Request Status *</label>
                    <select id="modalStatusSelect" name="status" required onchange="toggleDeclineBox(this.value)">
                        <option value="pending">Pending Verification</option>
                        <option value="processing">Processing (Accepted)</option>
                        <option value="ready_for_pickup">Ready for Pickup</option>
                        <option value="rejected">Decline / Reject Request</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="modalPickupDate">Target Pickup Date (If accepted)</label>
                    <input type="date" id="modalPickupDate" name="pickup_date">
                </div>

                <div class="form-group">
                    <label for="modalAdminRemarks">Staff Remarks / Instructions for Applicant</label>
                    <textarea id="modalAdminRemarks" name="admin_remarks" rows="2" placeholder="e.g. Please bring 1 valid ID and 2x2 photo upon pickup."></textarea>
                </div>

                <!-- DECLINE REASON BOX -->
                <div class="decline-box" id="declineBox">
                    <div class="form-group" style="margin-bottom:0;">
                        <label for="modalDeclineReason">⚠️ Reason why request is declined (Will be emailed to resident):</label>
                        <textarea id="modalDeclineReason" name="decline_reason" rows="3" placeholder="e.g. Missing valid ID proof or uploaded document is unreadable. Please submit a clear photo."></textarea>
                    </div>
                </div>

                <div style="margin-top: 25px; display:flex; gap:10px;">
                    <button type="button" class="btn-action" style="flex:1; padding:12px;" onclick="closeModal('requestModal')">Cancel</button>
                    <button type="submit" class="btn-primary" style="flex:2;" id="btnSaveRequest">Save & Send Email Notification 📧</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL: EDIT DOCUMENT PRICING & PROCESSING -->
    <div class="modal-overlay" id="docTypeModal">
        <div class="modal-body-card">
            <span class="modal-close" onclick="closeModal('docTypeModal')">&times;</span>
            <h3 style="color: var(--primary-navy); margin-bottom: 15px;">⚙️ Edit Document Settings & Price</h3>

            <form id="updateDocTypeForm">
                <input type="hidden" name="action" value="update_document_type">
                <input type="hidden" id="editDocId" name="doc_id" value="">

                <div class="form-group">
                    <label>Document Name</label>
                    <input type="text" id="editDocName" readonly style="background:#f2f2f2;">
                </div>

                <div class="form-row" style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">
                    <div class="form-group">
                        <label for="editFeeAmount">Price / Fee (₱) *</label>
                        <input type="number" step="0.01" min="0" id="editFeeAmount" name="fee_amount" required>
                    </div>
                    <div class="form-group">
                        <label for="editProcessingTime">Preferred Processing Time *</label>
                        <input type="text" id="editProcessingTime" name="processing_time" required placeholder="e.g. 1 - 2 Business Days">
                    </div>
                </div>

                <div class="form-group">
                    <label for="editValidity">Validity Period</label>
                    <input type="text" id="editValidity" name="validity" placeholder="e.g. 6 Months">
                </div>

                <div class="form-group">
                    <label for="editRequirements">Requirements Checklist</label>
                    <textarea id="editRequirements" name="requirements" rows="3"></textarea>
                </div>

                <div class="form-group">
                    <label for="editStatus">Document Availability Status</label>
                    <select id="editStatus" name="status">
                        <option value="active">Active (Available on portal)</option>
                        <option value="inactive">Disabled (Hidden from portal)</option>
                    </select>
                </div>

                <button type="submit" class="btn-primary">Save Document Settings</button>
            </form>
        </div>
    </div>

    <!-- MODAL: EDIT RESIDENT USER INFO -->
    <div class="modal-overlay" id="userEditModal">
        <div class="modal-body-card">
            <span class="modal-close" onclick="closeModal('userEditModal')">&times;</span>
            <h3 style="color: var(--primary-navy); margin-bottom: 15px;">👤 Edit Resident Information</h3>

            <form id="editUserForm">
                <input type="hidden" name="action" value="update_user_info">
                <input type="hidden" id="editUserId" name="user_id" value="">

                <div class="form-row" style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">
                    <div class="form-group">
                        <label for="editUserFirst">First Name *</label>
                        <input type="text" id="editUserFirst" name="first_name" required>
                    </div>
                    <div class="form-group">
                        <label for="editUserMiddle">Middle Name</label>
                        <input type="text" id="editUserMiddle" name="middle_name">
                    </div>
                </div>

                <div class="form-row" style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">
                    <div class="form-group">
                        <label for="editUserLast">Last Name *</label>
                        <input type="text" id="editUserLast" name="last_name" required>
                    </div>
                    <div class="form-group">
                        <label for="editUserSuffix">Suffix</label>
                        <input type="text" id="editUserSuffix" name="suffix" placeholder="Jr., III">
                    </div>
                </div>

                <div class="form-row" style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">
                    <div class="form-group">
                        <label for="editUserEmail">Email Address *</label>
                        <input type="email" id="editUserEmail" name="email" required>
                    </div>
                    <div class="form-group">
                        <label for="editUserPhone">Mobile Phone</label>
                        <input type="tel" id="editUserPhone" name="mobile_phone" placeholder="09XX-XXX-YYYY" pattern="09[0-9]{2}-[0-9]{3}-[0-9]{4}" maxlength="13" inputmode="numeric">
                    </div>
                </div>

                <div class="form-group">
                    <label for="editUserStreet">Street Address</label>
                    <input type="text" id="editUserStreet" name="street_address">
                </div>

                <div class="form-row" style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">
                    <div class="form-group">
                        <label for="editUserEmploymentStatus">Employment Status *</label>
                        <select id="editUserEmploymentStatus" name="employment_status" required>
                            <option value="">Select...</option>
                            <option value="unemployed">Unemployed</option>
                            <option value="student">Student</option>
                            <option value="employed">Employed</option>
                        </select>
                    </div>
                    <div class="form-group" id="editUserOccupationGroup" style="display:none;">
                        <label for="editUserOccupation">Occupation *</label>
                        <input type="text" id="editUserOccupation" name="occupation">
                    </div>
                </div>

                <div class="form-group">
                    <label for="editUserPassword">Change Password</label>
                    <input type="password" id="editUserPassword" name="new_password" minlength="6" autocomplete="new-password" placeholder="Leave blank to keep current password">
                </div>

                <button type="submit" class="btn-primary">Save Resident Info</button>
            </form>
        </div>
    </div>
    <!-- MODAL: REGISTER NEW ADMIN / STAFF -->
    <div class="modal-overlay" id="registerAdminModal">
        <div class="modal-body-card">
            <span class="modal-close" onclick="closeModal('registerAdminModal')">&times;</span>
            <h3 style="color: var(--primary-navy); margin-bottom: 10px;">👤 Register New Admin / Staff Account</h3>
            <p style="color: #718096; font-size: 0.88rem; margin-bottom: 20px;">Create a new administrative account for barangay officers. This form is only accessible by active Master Admins.</p>

            <form id="registerAdminForm">
                <input type="hidden" name="action" value="register_admin_user">

                <div class="form-group">
                    <label for="newAdminFullName">Full Name *</label>
                    <input type="text" id="newAdminFullName" name="full_name" required placeholder="e.g. Hon. Juan Dela Cruz">
                </div>

                <div class="form-group">
                    <label for="newAdminEmail">Email Address (For 2FA Login OTP) *</label>
                    <input type="email" id="newAdminEmail" name="email" required placeholder="e.g. admin.juan@barangay.gov.ph">
                </div>

                <div class="form-group">
                    <label for="newAdminRole">Access Role *</label>
                    <select id="newAdminRole" name="role" required>
                        <option value="staff">Staff Officer (Handle requests & view data)</option>
                        <option value="admin">Master Administrator (Full control & manage staff)</option>
                    </select>
                </div>

                <div class="form-group">
                    <label for="newAdminPassword">Account Password *</label>
                    <input type="password" id="newAdminPassword" name="password" required placeholder="Minimum 8 characters">
                </div>

                <div style="margin-top: 25px; display:flex; gap:10px;">
                    <button type="submit" class="btn-action btn-success" style="background:#555555; border-color:#555555; flex:1; padding:12px; font-weight:bold; color:white;" id="btnSaveAdmin">Create Admin Account ✅</button>
                    <button type="button" class="btn-action" style="padding:12px;" onclick="closeModal('registerAdminModal')">Cancel</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL: CHANGE ADMIN / STAFF PASSWORD -->
    <div class="modal-overlay" id="changeAdminPassModal">
        <div class="modal-body-card">
            <span class="modal-close" onclick="closeModal('changeAdminPassModal')">&times;</span>
            <h3 style="color: var(--primary-navy); margin-bottom: 10px;">🔑 Change Admin / Staff Password</h3>
            <p style="color: #718096; font-size: 0.88rem; margin-bottom: 20px;">Set a new password for staff account: <strong id="changeAdminPassName"></strong></p>

            <form id="changeAdminPassForm">
                <input type="hidden" name="action" value="change_admin_password">
                <input type="hidden" id="changeAdminId" name="admin_id" value="">

                <div class="form-group">
                    <label for="newAdminAccountPassword">New Password *</label>
                    <input type="password" id="newAdminAccountPassword" name="new_password" required minlength="6" placeholder="Enter new password (min. 6 chars)">
                </div>

                <div style="margin-top: 20px; display:flex; gap:10px;">
                    <button type="submit" class="btn-action btn-success" style="background:#555555; border-color:#555555; flex:1; padding:12px; font-weight:bold; color:white;">Update Staff Password 🔑</button>
                    <button type="button" class="btn-action" style="padding:12px;" onclick="closeModal('changeAdminPassModal')">Cancel</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL: CHANGE MASTER ADMIN EMAIL -->
    <div class="modal-overlay" id="changeAdminEmailModal">
        <div class="modal-body-card">
            <span class="modal-close" onclick="closeModal('changeAdminEmailModal')">&times;</span>
            <h3 style="color: var(--primary-navy); margin-bottom: 10px;">✉️ Change Master Admin Email</h3>
            <p style="color: #718096; font-size: 0.88rem; margin-bottom: 20px;">This email receives the security code during Master Admin login.</p>

            <form id="changeAdminEmailForm">
                <input type="hidden" name="action" value="change_admin_email">

                <div class="form-group">
                    <label for="newMasterAdminEmail">New Email Address *</label>
                    <input type="email" id="newMasterAdminEmail" name="email" required autocomplete="email" value="<?php echo htmlspecialchars($_SESSION['staff_email'] ?? '', ENT_QUOTES, 'UTF-8'); ?>">
                </div>

                <div style="margin-top: 20px; display:flex; gap:10px;">
                    <button type="submit" class="btn-action btn-success" style="background:#555555; border-color:#555555; flex:1; padding:12px; font-weight:bold; color:white;">Update Email ✉️</button>
                    <button type="button" class="btn-action" style="padding:12px;" onclick="closeModal('changeAdminEmailModal')">Cancel</button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL: PUBLISH / EDIT ANNOUNCEMENT -->
    <div class="modal-overlay" id="announcementModal">
        <div class="modal-body-card" style="max-width: 640px;">
            <span class="modal-close" onclick="closeModal('announcementModal')">&times;</span>
            <h3 style="color: var(--primary-navy); margin-bottom: 10px;" id="announcementModalTitle">📢 Publish New Announcement</h3>
            <p style="color: #718096; font-size: 0.88rem; margin-bottom: 20px;">This announcement will appear on the resident portal under <strong>Official Barangay Announcements</strong>.</p>

            <div id="announcementAlert" style="display:none; padding:10px; border-radius:6px; margin-bottom:15px; font-size:0.88rem;"></div>

            <form id="announcementForm">
                <input type="hidden" name="action" value="save_announcement">
                <input type="hidden" id="announcementId" name="announcement_id" value="">

                <div class="form-group">
                    <label for="announcementTitle">Announcement Title *</label>
                    <input type="text" id="announcementTitle" name="title" required placeholder="e.g. Community Clean-Up Drive on August 30">
                </div>

                <div class="form-group">
                    <label for="announcementContent">Announcement Content *</label>
                    <textarea id="announcementContent" name="content" rows="7" required placeholder="Write the full announcement message here..." style="width:100%; padding:10px; border:1.5px solid #e2e8f0; border-radius:6px; font-size:0.93rem; resize:vertical;"></textarea>
                </div>

                <div class="form-group">
                    <label for="announcementCategory">Category / Type</label>
                    <select id="announcementCategory" name="category" style="width:100%; padding:10px; border:1.5px solid #e2e8f0; border-radius:6px; font-size:0.93rem;">
                        <option value="general">📋 General Notice</option>
                        <option value="health">🏥 Health & Safety</option>
                        <option value="livelihood">💼 Livelihood & Employment</option>
                        <option value="event">🎉 Community Event</option>
                        <option value="advisory">⚠️ Advisory</option>
                        <option value="services">📄 Document Services</option>
                    </select>
                </div>

                <div style="margin-top: 25px; display:flex; gap:10px;">
                    <button type="submit" class="btn-action btn-success" id="btnSaveAnnouncement" style="background:#555555; border-color:#555555; flex:1; padding:12px; font-weight:bold; color:white;">Publish Announcement 📢</button>
                    <button type="button" class="btn-action" style="padding:12px;" onclick="closeModal('announcementModal')">Cancel</button>
                </div>
            </form>
        </div>
    </div>

<script src="https://unpkg.com/html5-qrcode" defer></script>
<script>
let allRequestsData = [];
let currentFilterStatus = 'all';

// --- AUTH LOGIC ---
const staffLoginForm = document.getElementById('staffLoginForm');
if (staffLoginForm) {
    staffLoginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const btn = document.getElementById('loginBtn');
        const alertBox = document.getElementById('loginAlert');
        btn.disabled = true;
        btn.textContent = 'Logging in... ⏳';

        const formData = new FormData(this);
        fetch('php/staff-api.php', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                window.location.reload();
            } else {
                alertBox.style.display = 'block';
                alertBox.style.background = '#fed7d7';
                alertBox.style.color = '#9b2c2c';
                alertBox.textContent = data.message;
                btn.disabled = false;
                btn.textContent = 'Log In to Staff Portal';
            }
        });
    });
}

function logoutStaff() {
    fetch('php/staff-api.php?action=staff_logout')
    .then(() => window.location.reload());
}

// --- TABS LOGIC ---
function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    const selectedButton = document.querySelector(`.tab-btn[onclick*="switchTab('${tabId}')"]`);
    if (selectedButton) selectedButton.classList.add('active');
    document.getElementById('tab-' + tabId).classList.add('active');

    if (tabId === 'requests') fetchRequests();
    if (tabId === 'documents') fetchDocumentTypes();
    if (tabId === 'announcements') fetchAnnouncements();
    if (tabId === 'users') fetchUsers();
    if (tabId === 'admins') fetchAdmins();
}

let pickupScanner = null;
let pickupScannerStarted = false;
let pickupScanInProgress = false;

function showPickupScanResult(message, success) {
    const result = document.getElementById('qr-scan-result');
    if (!result) return;
    result.style.display = 'block';
    result.style.background = success ? '#c6f6d5' : '#fed7d7';
    result.style.color = success ? '#22543d' : '#9b2c2c';
    result.textContent = message;
}

function validatePickupQr(value) {
    const qrValue = String(value || '').trim();
    if (!qrValue) {
        showPickupScanResult('Enter a Tracking ID or scan a pickup QR code.', false);
        return;
    }

    if (pickupScanInProgress) return;
    pickupScanInProgress = true;

    const formData = new FormData();
    formData.append('action', 'scan_pickup_qr');
    formData.append('qr_value', qrValue);

    fetch('php/staff-api.php', { method: 'POST', body: formData })
        .then(response => response.json())
        .then(data => {
            showPickupScanResult(data.message, data.success);
            if (data.success) {
                document.getElementById('manualQrValue').value = '';
                fetchRequests();
            }
        })
        .catch(() => showPickupScanResult('Unable to validate the Tracking ID or pickup QR code.', false))
        .finally(() => {
            pickupScanInProgress = false;
        });
}

let pickupCameraOrientation = 'normal';

function applyPickupCameraOrientation() {
    const reader = document.getElementById('qr-reader');
    if (reader) {
        const video = reader.querySelector('video');
        if (video) {
            video.style.transform = pickupCameraOrientation === 'mirrored' ? 'scaleX(-1)' : 'none';
        }
    }
}

function startPickupScanner() {
    if (pickupScannerStarted || typeof Html5Qrcode === 'undefined') return;
    const reader = document.getElementById('qr-reader');
    if (!reader) return;

    document.getElementById('cameraPanel').style.display = 'block';
    document.getElementById('startQrCameraBtn').disabled = true;

    pickupScanner = new Html5Qrcode('qr-reader');
    pickupScanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        decodedText => {
            validatePickupQr(decodedText);
        },
        () => {}
    ).then(() => {
        pickupScannerStarted = true;
        applyPickupCameraOrientation();
    }).catch(() => {
        document.getElementById('cameraPanel').style.display = 'none';
        document.getElementById('startQrCameraBtn').disabled = false;
        showPickupScanResult('Camera access is unavailable. Use the manual QR value field below.', false);
    });
}

function stopPickupScanner() {
    if (!pickupScanner) return;

    pickupScanner.stop()
        .catch(() => {})
        .finally(() => {
            pickupScanner.clear().catch(() => {});
            pickupScanner = null;
            pickupScannerStarted = false;
            document.getElementById('cameraPanel').style.display = 'none';
            document.getElementById('startQrCameraBtn').disabled = false;
        });
}

document.getElementById('startQrCameraBtn')?.addEventListener('click', startPickupScanner);
document.getElementById('stopQrCameraBtn')?.addEventListener('click', stopPickupScanner);
document.querySelectorAll('[data-pickup-orientation]').forEach(button => {
    button.addEventListener('click', () => {
        pickupCameraOrientation = button.dataset.pickupOrientation;
        document.querySelectorAll('[data-pickup-orientation]').forEach(item => item.classList.toggle('active', item === button));
        applyPickupCameraOrientation();
        if (pickupScannerStarted) {
            stopPickupScanner();
            setTimeout(startPickupScanner, 150);
        }
    });
});

document.getElementById('manualQrForm')?.addEventListener('submit', function(event) {
    event.preventDefault();
    validatePickupQr(document.getElementById('manualQrValue').value);
});

document.getElementById('qrImageFile')?.addEventListener('change', function() {
    const file = this.files && this.files[0];
    if (!file || typeof Html5Qrcode === 'undefined') return;

    const fileScanner = new Html5Qrcode('qr-reader');
    fileScanner.scanFile(file, true)
        .then(decodedText => validatePickupQr(decodedText))
        .catch(() => showPickupScanResult('No readable QR code was found in that image.', false))
        .finally(() => {
            fileScanner.clear().catch(() => {});
            this.value = '';
        });
});

function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function openAnnouncementModal(announcement = null) {
    const form = document.getElementById('announcementForm');
    const modalTitle = document.getElementById('announcementModalTitle');
    const alertBox = document.getElementById('announcementAlert');
    if (form) form.reset();
    if (alertBox) {
        alertBox.style.display = 'none';
        alertBox.textContent = '';
    }

    document.getElementById('announcementId').value = '';
    document.getElementById('announcementTitle').value = '';
    document.getElementById('announcementContent').value = '';
    document.getElementById('announcementCategory').value = 'general';

    if (announcement) {
        document.getElementById('announcementId').value = announcement.id;
        document.getElementById('announcementTitle').value = announcement.title || '';
        document.getElementById('announcementContent').value = announcement.content || '';
        document.getElementById('announcementCategory').value = announcement.category || 'general';
        modalTitle.textContent = '✏️ Edit Announcement';
        document.getElementById('btnSaveAnnouncement').textContent = 'Save Changes 📢';
    } else {
        modalTitle.textContent = '📢 Publish New Announcement';
        document.getElementById('btnSaveAnnouncement').textContent = 'Publish Announcement 📢';
    }

    openModal('announcementModal');
}

function fetchAnnouncements() {
    fetch('php/staff-api.php?action=get_announcements')
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            renderAnnouncementsTable(data.announcements || []);
        }
    });
}

function renderAnnouncementsTable(announcements) {
    const tbody = document.getElementById('announcementsTableBody');
    if (!tbody) return;

    if (!announcements.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#999; padding:20px;">No announcements published yet.</td></tr>';
        return;
    }

    const categoryLabels = {
        general: '📋 General Notice',
        health: '🏥 Health & Safety',
        livelihood: '💼 Livelihood',
        event: '🎉 Community Event',
        advisory: '⚠️ Advisory',
        services: '📄 Services'
    };

    tbody.innerHTML = announcements.map(a => {
        const categoryLabel = categoryLabels[a.category] || categoryLabels.general;
        const safeAnnouncement = JSON.stringify(a).replace(/'/g, '\\u0027');
        const safeTitle = JSON.stringify(a.title || '').replace(/'/g, '\\u0027');

        return `
            <tr>
                <td>#${a.id}</td>
                <td>
                    <strong>${a.title}</strong><br>
                    <span style="font-size:0.8rem; color:#718096;">${categoryLabel}</span>
                </td>
                <td>${a.created_by_name || 'Barangay Staff'}</td>
                <td>${a.created_at}</td>
                <td>${a.updated_at}</td>
                <td>
                    <button type="button" class="btn-action" onclick='openAnnouncementModal(${safeAnnouncement})'>Edit ✏️</button>
                    <button type="button" class="btn-action btn-danger" onclick='deleteAnnouncement(${a.id}, ${safeTitle})'>Delete 🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

function deleteAnnouncement(id, title) {
    if (!confirm(`Delete the announcement "${title}"? This will remove it from the resident announcements feed.`)) {
        return;
    }

    const formData = new FormData();
    formData.append('action', 'delete_announcement');
    formData.append('announcement_id', id);

    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        if (data.success) fetchAnnouncements();
    });
}

// --- FETCH & RENDER REQUESTS ---
function fetchRequests() {
    const search = document.getElementById('searchRequestsInput')?.value || '';
    fetch(`php/staff-api.php?action=get_requests&status=${currentFilterStatus}&search=${encodeURIComponent(search)}`)
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            allRequestsData = data.requests;
            renderRequestsTable(data.requests);
            updateStats(data.stats);
        }
    });
}

function filterRequests(status, btn) {
    currentFilterStatus = status;
    document.querySelectorAll('.status-filter-group .btn-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    fetchRequests();
}

function renderRequestsTable(requests) {
    const tbody = document.getElementById('requestsTableBody');
    if (!tbody) return;

    if (requests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#999; padding:20px;">No document requests found.</td></tr>';
        return;
    }

    let html = '';
    requests.forEach(r => {
        let badgeClass = 'badge-pending';
        if (r.status === 'processing') badgeClass = 'badge-processing';
        if (r.status === 'ready_for_pickup') badgeClass = 'badge-ready';
        if (r.status === 'picked_up') badgeClass = 'badge-completed';
        if (r.status === 'rejected') badgeClass = 'badge-rejected';

        html += `
            <tr>
                <td><strong style="color:var(--primary-orange);">${r.reference_no}</strong></td>
                <td>
                    <strong>${r.resident_name}</strong><br>
                    <span style="font-size:0.8rem; color:#718096;">✉️ ${r.resident_email}</span>
                </td>
                <td><strong>${r.doc_name}</strong><br><span style="font-size:0.78rem; color:#666;">Purpose: ${r.purpose}</span></td>
                <td>${r.created_at}</td>
                <td>₱${r.fee_amount}</td>
                <td><span class="badge-status ${badgeClass}">${r.status.replace('_', ' ')}</span></td>
                <td>
                    ${r.status === 'picked_up' ? '<span style="color:#2f855a; font-weight:700;">Validated by QR ✅</span>' : `<button class="btn-action btn-success" onclick="openHandleModal(${r.id})">Review & Process 📋</button>`}
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

function updateStats(stats) {
    if (!stats) return;
    document.getElementById('statTotalRequests').textContent = stats.total_requests;
    document.getElementById('statPendingRequests').textContent = stats.pending_requests;
    document.getElementById('statCompletedRequests').textContent = stats.completed_requests;
    document.getElementById('statTotalUsers').textContent = stats.total_users;
}

function openHandleModal(reqId) {
    const req = allRequestsData.find(r => r.id == reqId);
    if (!req) return;

    document.getElementById('modalReqId').value = req.id;
    document.getElementById('modalStatusSelect').value = req.status;
    document.getElementById('modalPickupDate').value = req.pickup_date || '';
    document.getElementById('modalAdminRemarks').value = req.admin_remarks || '';
    
    const escapeRequestText = value => String(value || '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[character]));
    let detailsHtml = `
        <p><strong>Tracking ID:</strong> <span style="color:var(--primary-orange); font-weight:bold;">${req.reference_no}</span></p>
        <p><strong>Applicant:</strong> ${req.resident_name} (${req.resident_email}) | 📞 ${req.resident_phone}</p>
        <p><strong>Document:</strong> ${req.doc_name} (${req.copies} copy/ies) - Fee: ₱${req.fee_amount}</p>
        <p><strong>Purpose:</strong> ${req.purpose}</p>
        <p><strong>Additional Notes / Remarks:</strong> <span style="white-space:pre-wrap;">${escapeRequestText(req.notes || 'None provided')}</span></p>
        ${req.attachment ? `<p><strong>Attachment:</strong> <a href="../${req.attachment}" target="_blank" style="color:#3182ce; font-weight:bold;">📎 View Uploaded Document/ID</a></p>` : ''}
    `;
    document.getElementById('requestModalDetails').innerHTML = detailsHtml;

    toggleDeclineBox(req.status);
    openModal('requestModal');
}

function toggleDeclineBox(status) {
    const declineBox = document.getElementById('declineBox');
    if (status === 'rejected' || status === 'cancelled') {
        declineBox.style.display = 'block';
    } else {
        declineBox.style.display = 'none';
    }
}

document.getElementById('updateRequestForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSaveRequest');
    btn.disabled = true;
    btn.textContent = 'Saving & Sending Email... ⏳';

    const formData = new FormData(this);
    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        btn.disabled = false;
        btn.textContent = 'Save & Send Email Notification 📧';
        closeModal('requestModal');
        fetchRequests();
    });
});

document.getElementById('announcementForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSaveAnnouncement');
    const alertBox = document.getElementById('announcementAlert');
    btn.disabled = true;
    btn.textContent = 'Saving Announcement... ⏳';

    const formData = new FormData(this);
    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.text())
    .then(text => {
        console.log('Raw response:', text);
        try {
            const data = JSON.parse(text);
            if (alertBox) {
                alertBox.style.display = 'block';
                alertBox.style.background = data.success ? '#dcfce7' : '#fed7d7';
                alertBox.style.color = data.success ? '#166534' : '#9b2c2c';
                alertBox.textContent = data.message || 'An error occurred.';
            } else {
                alert(data.message);
            }

            btn.disabled = false;
            btn.textContent = document.getElementById('announcementId').value ? 'Save Changes 📢' : 'Publish Announcement 📢';

            if (data.success) {
                setTimeout(() => {
                    closeModal('announcementModal');
                    fetchAnnouncements();
                    document.getElementById('announcementForm').reset();
                }, 350);
            }
        } catch(e) {
            if (alertBox) {
                alertBox.style.display = 'block';
                alertBox.style.background = '#fed7d7';
                alertBox.style.color = '#9b2c2c';
                alertBox.textContent = 'Server Error: ' + text.substring(0, 200);
            }
            console.error('JSON parse error:', e);
            console.error('Raw response was:', text);
            btn.disabled = false;
            btn.textContent = document.getElementById('announcementId').value ? 'Save Changes 📢' : 'Publish Announcement 📢';
        }
    })
    .catch(error => {
        if (alertBox) {
            alertBox.style.display = 'block';
            alertBox.style.background = '#fed7d7';
            alertBox.style.color = '#9b2c2c';
            alertBox.textContent = 'Network error: ' + error.message;
        }
        console.error('Fetch error:', error);
        btn.disabled = false;
        btn.textContent = document.getElementById('announcementId').value ? 'Save Changes 📢' : 'Publish Announcement 📢';
    });
});

// --- FETCH & MANAGE DOCUMENT TYPES ---
function fetchDocumentTypes() {
    fetch('php/staff-api.php?action=get_document_types')
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            renderDocTypesTable(data.document_types);
        }
    });
}

function renderDocTypesTable(docs) {
    const tbody = document.getElementById('docTypesTableBody');
    if (!tbody) return;

    let html = '';
    docs.forEach(d => {
        html += `
            <tr>
                <td><code>${d.code}</code></td>
                <td><strong>${d.icon} ${d.name}</strong></td>
                <td><strong style="color:#2b6cb0;">₱${d.fee_amount.toFixed(2)}</strong></td>
                <td>${d.processing_time}</td>
                <td>${d.validity}</td>
                <td><span class="badge-status ${d.status === 'active' ? 'badge-active' : 'badge-disabled'}">${d.status}</span></td>
                <td>
                    <button class="btn-action" onclick='openEditDocModal(${JSON.stringify(d)})'>Edit Price & Time ✏️</button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

function openEditDocModal(doc) {
    document.getElementById('editDocId').value = doc.id;
    document.getElementById('editDocName').value = doc.name;
    document.getElementById('editFeeAmount').value = doc.fee_amount;
    document.getElementById('editProcessingTime').value = doc.processing_time;
    document.getElementById('editValidity').value = doc.validity;
    document.getElementById('editRequirements').value = doc.requirements;
    document.getElementById('editStatus').value = doc.status;
    openModal('docTypeModal');
}

document.getElementById('updateDocTypeForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        closeModal('docTypeModal');
        fetchDocumentTypes();
    });
});

// --- FETCH & MANAGE RESIDENT ACCOUNTS ---
function formatStaffPhone(value) {
    const digits = (value || '').replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return digits.slice(0, 4) + '-' + digits.slice(4);
    return digits.slice(0, 4) + '-' + digits.slice(4, 7) + '-' + digits.slice(7);
}

document.getElementById('editUserPhone')?.addEventListener('input', function () {
    this.value = formatStaffPhone(this.value);
});

function fetchUsers() {
    const search = document.getElementById('searchUsersInput')?.value || '';
    fetch(`php/staff-api.php?action=get_users&search=${encodeURIComponent(search)}`)
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            renderUsersTable(data.users);
        }
    });
}

function renderUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:#999; padding:20px;">No registered resident accounts.</td></tr>';
        return;
    }

    let html = '';
    users.forEach(u => {
        const isDis = u.status === 'disabled';
        const safeUserJson = JSON.stringify(u).replace(/'/g, '\\u0027');
        const safeUserName = JSON.stringify(u.full_name).replace(/'/g, '\\u0027');

        const assetUrl = path => {
            if (!path) return '';
            if (/^(https?:)?\//.test(path) || path.startsWith('../')) return path;
            return `../${path.replace(/^\/+/, '')}`;
        };
        const profilePicUrl = assetUrl(u.profile_pic);
        const frontIdUrl = assetUrl(u.valid_id_front);
        const backIdUrl = assetUrl(u.valid_id_back);

        const profilePic = profilePicUrl
            ? `<a href="${profilePicUrl}" target="_blank" rel="noopener noreferrer"><img src="${profilePicUrl}" alt="Profile" style="width:42px;height:42px;object-fit:cover;border-radius:50%;border:1px solid #ddd;"></a>`
            : '<span style="color:#999;">No photo</span>';

        const frontId = frontIdUrl
            ? `<a href="${frontIdUrl}" target="_blank" rel="noopener noreferrer" title="Open front ID"><img src="${frontIdUrl}" alt="Front ID" style="width:76px;height:52px;object-fit:cover;border:1px solid #ddd;border-radius:4px;"></a>`
            : '<span style="color:#999;">Front ID unavailable</span>';

        const backId = backIdUrl
            ? `<a href="${backIdUrl}" target="_blank" rel="noopener noreferrer" title="Open back ID"><img src="${backIdUrl}" alt="Back ID" style="width:76px;height:52px;object-fit:cover;border:1px solid #ddd;border-radius:4px;"></a>`
            : '<span style="color:#999;">Back ID unavailable</span>';

        html += `
            <tr>
                <td>#${u.id}</td>
                <td><strong>${u.full_name}</strong></td>
                <td>${u.email}</td>
                <td>${u.mobile_phone ? formatStaffPhone(u.mobile_phone) : 'N/A'}</td>
                <td>${u.address || 'N/A'}</td>
                <td><span class="badge-status ${isDis ? 'badge-disabled' : 'badge-active'}">${u.status}</span></td>
                <td>
                    <div style="display:flex; flex-direction:column; gap:8px; align-items:flex-start;">
                        <div>${profilePic}</div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:flex-start;">
                            <div><small style="display:block; color:#666; margin-bottom:3px;">Front</small>${frontId}</div>
                            <div><small style="display:block; color:#666; margin-bottom:3px;">Back</small>${backId}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <button type="button" class="btn-action" onclick='openEditUserModal(${safeUserJson})'>Edit Info ✏️</button>
                    ${isDis 
                        ? `<button class="btn-action btn-success" onclick="toggleUserStatus(${u.id}, 'active')">Enable Account ✅</button>` 
                        : `<button class="btn-action" onclick="toggleUserStatus(${u.id}, 'disabled')">Disable Account 🚫</button>`
                    }
                    <button type="button" class="btn-action btn-danger" onclick='deleteUserAccount(${u.id}, ${safeUserName})'>Delete 🗑️</button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

function openEditUserModal(u) {
    document.getElementById('editUserId').value = u.id;
    document.getElementById('editUserFirst').value = u.first_name;
    document.getElementById('editUserMiddle').value = u.middle_name;
    document.getElementById('editUserLast').value = u.last_name;
    document.getElementById('editUserSuffix').value = u.suffix;
    document.getElementById('editUserEmail').value = u.email;
    document.getElementById('editUserPhone').value = formatStaffPhone(u.mobile_phone);
    document.getElementById('editUserStreet').value = u.street_address;
    document.getElementById('editUserEmploymentStatus').value = u.employment_status || '';
    document.getElementById('editUserOccupation').value = u.occupation || '';
    updateEditUserOccupationVisibility();
    document.getElementById('editUserPassword').value = '';
    openModal('userEditModal');
}

function updateEditUserOccupationVisibility() {
    const status = document.getElementById('editUserEmploymentStatus').value;
    const occupationGroup = document.getElementById('editUserOccupationGroup');
    const occupationInput = document.getElementById('editUserOccupation');
    const isEmployed = status === 'employed';

    occupationGroup.style.display = isEmployed ? 'block' : 'none';
    occupationInput.required = isEmployed;
    occupationInput.disabled = !isEmployed;
    if (!isEmployed) occupationInput.value = '';
}

document.getElementById('editUserEmploymentStatus')?.addEventListener('change', updateEditUserOccupationVisibility);

document.getElementById('editUserForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        closeModal('userEditModal');
        fetchUsers();
    });
});

function toggleUserStatus(userId, newStatus) {
    if (!confirm(`Are you sure you want to set this user account status to "${newStatus.toUpperCase()}"?`)) return;

    const formData = new FormData();
    formData.append('action', 'update_user_status');
    formData.append('user_id', userId);
    formData.append('status', newStatus);

    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        fetchUsers();
    });
}

function deleteUserAccount(userId, name) {
    if (!confirm(`⚠️ PERMANENT DELETE WARNING:\n\nAre you sure you want to delete the resident account of "${name}"?\nThis will remove their profile and request history.`)) return;

    const formData = new FormData();
    formData.append('action', 'delete_user');
    formData.append('user_id', userId);

    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        fetchUsers();
    });
}

// --- FETCH & MANAGE ADMIN ACCOUNTS ---
function fetchAdmins() {
    fetch('php/staff-api.php?action=get_admin_users')
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            renderAdminsTable(data.admins);
        }
    });
}

function renderAdminsTable(admins) {
    const tbody = document.getElementById('adminsTableBody');
    if (!tbody) return;

    if (!admins || admins.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#999; padding:20px;">No admin accounts found.</td></tr>';
        return;
    }

    let html = '';
    admins.forEach(a => {
        const isDis = a.status === 'disabled';
        const safeAdminName = JSON.stringify(a.full_name).replace(/'/g, '\\u0027');
        const staffActions = a.role === 'Staff' ? `
                    <button type="button" class="btn-action" style="background:#4a5568; color:white; border-color:#4a5568;" onclick='openChangeAdminPassModal(${a.id}, ${safeAdminName})'>Change Password 🔑</button>
                    ${isDis 
                        ? `<button class="btn-action btn-success" onclick="toggleAdminStatus(${a.id}, 'active')">Enable Account ✅</button>` 
                        : `<button class="btn-action" onclick="toggleAdminStatus(${a.id}, 'disabled')">Disable Account 🚫</button>`
                    }
                    <button class="btn-action btn-danger" onclick='deleteStaffAccount(${a.id}, ${safeAdminName})'>Delete Account 🗑️</button>
                ` : '<span style="color:#718096;">Master Admin account</span>';
        html += `
            <tr>
                <td>#${a.id}</td>
                <td><strong>${a.full_name}</strong></td>
                <td>${a.email}</td>
                <td><span class="badge-status" style="background:${a.role === 'Admin' ? '#2b6cb0' : '#4a5568'}; color:white;">${a.role}</span></td>
                <td><span class="badge-status ${isDis ? 'badge-disabled' : 'badge-active'}">${a.status.toUpperCase()}</span></td>
                <td>${a.last_login}</td>
                <td>
                    ${staffActions}
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

document.getElementById('registerAdminForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSaveAdmin');
    btn.disabled = true;
    btn.textContent = 'Creating Account... ⏳';

    const formData = new FormData(this);
    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        btn.disabled = false;
        btn.textContent = 'Create Admin Account ✅';
        if (data.success) {
            closeModal('registerAdminModal');
            document.getElementById('registerAdminForm').reset();
            fetchAdmins();
        }
    });
});

function toggleAdminStatus(adminId, newStatus) {
    if (!confirm(`Are you sure you want to set this Admin/Staff account status to "${newStatus.toUpperCase()}"?`)) return;

    const formData = new FormData();
    formData.append('action', 'update_admin_status');
    formData.append('admin_id', adminId);
    formData.append('status', newStatus);

    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        fetchAdmins();
    });
}

function deleteStaffAccount(adminId, name) {
    if (!confirm(`PERMANENT DELETE WARNING:\n\nAre you sure you want to delete the staff account of "${name}"?`)) return;

    const formData = new FormData();
    formData.append('action', 'delete_admin_user');
    formData.append('admin_id', adminId);

    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        if (data.success) fetchAdmins();
    });
}

function openChangeAdminPassModal(adminId, name) {
    document.getElementById('changeAdminId').value = adminId;
    document.getElementById('changeAdminPassName').textContent = name;
    document.getElementById('newAdminAccountPassword').value = '';
    openModal('changeAdminPassModal');
}

function openChangeEmailModal() {
    openModal('changeAdminEmailModal');
}

document.getElementById('changeAdminPassForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        if (data.success) {
            closeModal('changeAdminPassModal');
        }
    });
});

document.getElementById('changeAdminEmailForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    fetch('php/staff-api.php', { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
        alert(data.message);
        if (data.success) {
            closeModal('changeAdminEmailModal');
            window.location.reload();
        }
    });
});

// Initialize Dashboard Data
fetchRequests();
fetchAnnouncements();
</script>

</body>
</html>
