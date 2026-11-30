<?php
$service = isset($_GET['service']) ? htmlspecialchars($_GET['service']) : 'request';
$isPublicAnnouncements = $service === 'announcements';

require_once 'config.php';

// Keep account-only services protected while allowing public announcements.
if (!isset($_SESSION['user_id']) && !$isPublicAnnouncements) {
    header('Location: ../landing.html');
    exit;
}

if ($isPublicAnnouncements) {
    require __DIR__ . '/services/announcements.php';
    exit;
}

$userName = isset($_SESSION['user_name']) ? htmlspecialchars($_SESSION['user_name']) : 'Guest';
$userId = $_SESSION['user_id'] ?? null;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo ucfirst($service); ?> Service - Barangay Services</title>
    <link rel="icon" type="image/jpeg" href="../images/logo.jpg">
    <link rel="stylesheet" href="../css/landing.css">
    <link rel="stylesheet" href="../css/language-switcher.css">
    <style>
        body {
            background-color: #f6f8fa;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #24292e;
        }

        .service-page-container {
            max-width: 1000px;
            margin: 40px auto;
            background: #ffffff;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }

        .service-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            padding-bottom: 20px;
            border-bottom: 1.5px solid #eaeaea;
            flex-wrap: wrap;
            gap: 15px;
        }

        .service-header h1 {
            color: var(--primary-orange, #555555);
            font-size: 1.8rem;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .user-badge {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .user-badge p {
            color: #555;
            font-size: 0.95rem;
        }

        .user-badge strong {
            color: #1a1a1a;
        }

        .logout-link {
            color: #dc3545;
            text-decoration: none;
            font-weight: 600;
            font-size: 0.9rem;
            padding: 5px 12px;
            border: 1px solid #dc3545;
            border-radius: 6px;
            transition: all 0.2s ease;
        }

        .logout-link:hover {
            background-color: #dc3545;
            color: white;
        }

        .back-nav {
            margin-bottom: 25px;
        }

        .back-link {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            color: var(--primary-orange, #555555);
            text-decoration: none;
            font-weight: 600;
            font-size: 0.95rem;
            transition: all 0.2s ease;
        }

        .back-link:hover {
            color: var(--dark-orange, #424242);
            transform: translateX(-3px);
        }

        .service-nav-tabs {
            display: flex;
            gap: 10px;
            margin-bottom: 30px;
            border-bottom: 1px solid #e1e4e8;
            padding-bottom: 12px;
            flex-wrap: wrap;
        }

        .service-tab {
            padding: 8px 18px;
            border-radius: 20px;
            text-decoration: none;
            color: #555;
            font-weight: 600;
            font-size: 0.92rem;
            background: #f0f2f5;
            transition: all 0.2s ease;
        }

        .service-tab:hover {
            background: #eeeeee;
            color: var(--primary-orange, #555555);
        }

        .service-tab.active {
            background: var(--primary-orange, #555555);
            color: #ffffff;
        }

        .service-content {
            margin-top: 20px;
        }

        @media (max-width: 768px) {
            html,
            body {
                max-width: 100%;
                overflow-x: hidden;
            }

            .service-page-container {
                margin: 20px 15px;
                padding: 25px 15px;
            }

            .service-header {
                flex-direction: column;
                align-items: flex-start;
            }

            .service-header h1 {
                font-size: 1.45rem;
            }

            .user-badge,
            .service-nav-tabs {
                width: 100%;
            }

            .service-nav-tabs {
                gap: 7px;
            }

            .service-tab {
                flex: 1 1 calc(50% - 7px);
                text-align: center;
                padding: 9px 8px;
                font-size: 0.82rem;
            }
        }
    </style>
</head>
<body>
    <div class="service-page-container">
        <div class="back-nav">
            <a href="../landing.html" class="back-link">← Back to Barangay Portal</a>
        </div>

        <div class="service-header">
            <h1>🏛️ Barangay Online Services</h1>
            <div class="user-badge">
                <p>Welcome, <strong><?php echo $userName; ?></strong></p>
            </div>
        </div>

        <div class="service-nav-tabs">
            <a href="service.php?service=request" class="service-tab <?php echo ($service === 'request') ? 'active' : ''; ?>">📄 Request Document</a>
            <a href="service.php?service=track" class="service-tab <?php echo ($service === 'track') ? 'active' : ''; ?>">🔍 Track Request</a>
            <a href="service.php?service=announcements" class="service-tab <?php echo ($service === 'announcements') ? 'active' : ''; ?>">📢 Announcements</a>
            <a href="services/contact.html" class="service-tab">📞 Contact Us</a>
        </div>

        <div class="service-content">
            <?php
            switch($service) {
                case 'request':
                    include 'services/request-document.php';
                    break;
                case 'track':
                    include 'services/track-request.php';
                    break;
                case 'announcements':
                    include 'services/announcements.php';
                    break;
                default:
                    include 'services/request-document.php';
            }
            ?>
        </div>
    </div>
<script src="../js/language.js"></script>
</body>
</html>