<?php
$isStandalonePage = basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'announcements.php';
if ($isStandalonePage) {
    header('Location: ../service.php?service=announcements');
    exit;
}

if (!isset($conn)) {
    require_once __DIR__ . '/../config.php';
}

$isPublicAnnouncements = $isPublicAnnouncements ?? false;

if ($isPublicAnnouncements) {
    ?><!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Barangay Announcements</title>
        <link rel="icon" type="image/jpeg" href="../images/logo.jpg">
        <link rel="stylesheet" href="../css/landing.css">
        <link rel="stylesheet" href="../css/contact.css">
        <link rel="stylesheet" href="../css/language-switcher.css">
    </head>
    <body>
    <nav class="navbar">
        <div class="nav-container">
            <a href="../landing.html" class="nav-logo">
                <img src="../images/logo.jpg" alt="Barangay Logo" class="logo-img">
                <span>Barangay Services</span>
            </a>
            <ul class="nav-menu">
                <li><a href="../landing.html" class="nav-link">Home</a></li>
                <li><a href="../landing.html#services" class="nav-link">Services</a></li>
                <li><a href="../landing.html#how-it-works" class="nav-link">How It Works</a></li>
                <li><a href="service.php?service=announcements" class="nav-link">Announcements</a></li>
                <li><a href="../landing.html#about" class="nav-link">About</a></li>
            </ul>
            <div class="hamburger"><span></span><span></span><span></span></div>
        </div>
    </nav>
    <main class="contact-page announcements-page">
        <div class="contact-container">
            <div class="contact-header">
                <h1>Barangay Announcements</h1>
                <p>Stay informed about the latest programs, advisories, events, and community notices from your barangay.</p>
            </div>
    <?php
}
?>

<div class="announcements-container">
    <?php
    $hasDbAnnouncements = false;
    if (isset($conn) && $conn) {
        try {
            $checkTable = $conn->query("SHOW TABLES LIKE 'announcements'");
            if ($checkTable && $checkTable->num_rows > 0) {
                $annRes = $conn->query("SELECT * FROM announcements ORDER BY id DESC LIMIT 10");
                if ($annRes && $annRes->num_rows > 0) {
                    $hasDbAnnouncements = true;
                    while ($ann = $annRes->fetch_assoc()) {
                        $category = $ann['category'] ?? 'general';
                        $categoryMeta = [
                            'general' => ['label' => 'General Notice', 'emoji' => '📢'],
                            'health' => ['label' => 'Health & Safety', 'emoji' => '🩺'],
                            'livelihood' => ['label' => 'Livelihood', 'emoji' => '🌱'],
                            'event' => ['label' => 'Community Event', 'emoji' => '🎉'],
                            'advisory' => ['label' => 'Advisory', 'emoji' => '⚠️'],
                            'services' => ['label' => 'Services', 'emoji' => '🏛️']
                        ];
                        $categoryInfo = $categoryMeta[$category] ?? $categoryMeta['general'];
                        ?>
                        <article class="announcement-card">
                            <div class="announcement-icon">📢</div>
                            <div class="announcement-details">
                                <div class="announcement-date"><?php echo date('F d, Y', strtotime($ann['created_at'] ?? 'now')); ?></div>
                                <span class="announcement-category">
                                    <span class="announcement-category-emoji" aria-hidden="true"><?php echo $categoryInfo['emoji']; ?></span>
                                    <?php echo htmlspecialchars($categoryInfo['label']); ?>
                                </span>
                                <h2><?php echo htmlspecialchars($ann['title']); ?></h2>
                                <p><?php echo nl2br(htmlspecialchars($ann['content'])); ?></p>
                            </div>
                        </article>
                        <?php
                    }
                }
            }
        } catch (Exception $e) {}
    }

    if (!$hasDbAnnouncements) {
        ?>
        <div class="announcement-empty">
            <div class="announcement-icon">📢</div>
            <p>No official barangay announcements have been posted yet.</p>
        </div>
        <?php
    }
    ?>
</div>

<?php if ($isPublicAnnouncements): ?>
    <div class="back-container">
        <a href="../landing.html" class="back-button">← Back to Home</a>
    </div>
    </div>
    </main>
    <footer class="footer">
        <div class="container"><p>&copy; 2026 Barangay Services. All rights reserved.</p></div>
    </footer>
    <script>
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');

        if (hamburger && navMenu) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            navMenu.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                });
            });
        }
    </script>
    <script src="../js/language.js"></script>
    </body>
    </html>
<?php endif; ?>

