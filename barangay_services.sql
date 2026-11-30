-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Sep 30, 2026 at 03:09 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `barangay_services`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_users`
--

CREATE TABLE `admin_users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `role` enum('admin','staff') DEFAULT 'staff',
  `status` enum('active','disabled') DEFAULT 'active',
  `email_verified` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `last_login` datetime DEFAULT NULL,
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_users`
--

INSERT INTO `admin_users` (`id`, `full_name`, `email`, `role`, `status`, `email_verified`, `created_at`, `last_login`, `password`) VALUES
(1, 'Barangay Master Admin', 'jermaintelan12@gmail.com', 'admin', 'active', 1, '2026-08-28 12:37:11', '2026-09-22 11:40:24', '$2y$10$JF3qvkLiBKJLOUeqaSSjN.utOIQfBQNP6CXYaXP.XpGRNUiivYAJ2'),
(4, 'Xensua Asahi', 'xensuaqt@gmail.com', 'staff', 'active', 1, '2026-09-06 02:41:39', '2026-09-08 21:44:45', '$2y$10$MgDt0SpfXU6nBDSzwpb5OeKGdT9s448YNKHFE6hZQmAZQPY3LbEki');

-- --------------------------------------------------------

--
-- Table structure for table `admin_verifications`
--

CREATE TABLE `admin_verifications` (
  `id` int(11) NOT NULL,
  `email` varchar(150) NOT NULL,
  `verification_code` varchar(6) NOT NULL,
  `type` enum('login','registration') DEFAULT 'login',
  `expires_at` datetime NOT NULL,
  `is_verified` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_verifications`
--

INSERT INTO `admin_verifications` (`id`, `email`, `verification_code`, `type`, `expires_at`, `is_verified`, `created_at`) VALUES
(1, 'jermaintelan12@gmail.com', '172168', 'login', '2026-08-28 20:47:32', 0, '2026-08-28 12:37:32'),
(2, 'jermaintelan12@gmail.com', '306018', 'login', '2026-08-28 20:49:15', 1, '2026-08-28 12:39:15'),
(3, 'jermaintelan12@gmail.com', '680196', 'login', '2026-08-28 21:02:08', 1, '2026-08-28 12:52:08'),
(4, 'jermaintelan12@gmail.com', '582470', 'login', '2026-08-28 21:05:23', 1, '2026-08-28 12:55:23'),
(5, 'jermaintelan12@gmail.com', '642332', 'login', '2026-08-28 21:14:24', 1, '2026-08-28 13:04:24'),
(6, 'jermaintelan12@gmail.com', '676292', 'login', '2026-08-28 21:37:23', 1, '2026-08-28 13:27:23'),
(7, 'jermaintelan12@gmail.com', '414562', 'login', '2026-08-29 15:28:48', 1, '2026-08-29 07:18:48'),
(8, 'jermaintelan12@gmail.com', '308133', 'login', '2026-08-29 15:55:07', 1, '2026-08-29 07:45:07'),
(9, 'jermaintelan12@gmail.com', '909750', 'login', '2026-08-29 16:43:31', 1, '2026-08-29 08:33:31'),
(10, 'jermaintelan12@gmail.com', '118208', 'login', '2026-08-29 17:03:32', 0, '2026-08-29 08:53:32'),
(11, 'jermaintelan12@gmail.com', '590503', 'login', '2026-08-29 17:03:40', 0, '2026-08-29 08:53:40'),
(12, 'jermaintelan12@gmail.com', '126133', 'login', '2026-08-29 17:09:58', 0, '2026-08-29 08:59:58'),
(13, 'jermaintelan12@gmail.com', '636964', 'login', '2026-08-29 17:10:00', 0, '2026-08-29 09:00:00'),
(14, 'jermaintelan12@gmail.com', '322079', 'login', '2026-08-29 17:10:02', 0, '2026-08-29 09:00:02'),
(15, 'jermaintelan12@gmail.com', '852002', 'login', '2026-08-29 17:10:22', 0, '2026-08-29 09:00:22'),
(16, 'jermaintelan12@gmail.com', '854465', 'login', '2026-08-29 17:10:23', 0, '2026-08-29 09:00:23'),
(17, 'jermaintelan12@gmail.com', '972079', 'login', '2026-08-29 17:10:23', 0, '2026-08-29 09:00:23'),
(18, 'jermaintelan12@gmail.com', '895581', 'login', '2026-08-29 17:10:23', 0, '2026-08-29 09:00:23'),
(19, 'jermaintelan12@gmail.com', '718241', 'login', '2026-08-29 17:10:23', 0, '2026-08-29 09:00:23'),
(20, 'jermaintelan12@gmail.com', '823001', 'login', '2026-08-29 17:10:23', 0, '2026-08-29 09:00:23'),
(21, 'jermaintelan12@gmail.com', '641780', 'login', '2026-08-29 17:10:23', 0, '2026-08-29 09:00:23'),
(22, 'jermaintelan12@gmail.com', '642811', 'login', '2026-08-29 17:10:23', 0, '2026-08-29 09:00:23'),
(23, 'jermaintelan12@gmail.com', '451928', 'login', '2026-08-29 17:10:27', 0, '2026-08-29 09:00:27'),
(24, 'jermaintelan12@gmail.com', '222447', 'login', '2026-08-29 17:10:27', 0, '2026-08-29 09:00:27'),
(25, 'jermaintelan12@gmail.com', '807020', 'login', '2026-08-29 17:10:27', 0, '2026-08-29 09:00:27'),
(26, 'jermaintelan12@gmail.com', '642615', 'login', '2026-08-29 17:11:13', 0, '2026-08-29 09:01:13'),
(27, 'jermaintelan12@gmail.com', '303286', 'login', '2026-08-29 17:11:13', 0, '2026-08-29 09:01:13'),
(28, 'jermaintelan12@gmail.com', '735140', 'login', '2026-08-29 17:11:14', 0, '2026-08-29 09:01:14'),
(29, 'jermaintelan12@gmail.com', '154859', 'login', '2026-08-29 17:11:14', 0, '2026-08-29 09:01:14'),
(30, 'jermaintelan12@gmail.com', '726434', 'login', '2026-08-29 17:11:14', 0, '2026-08-29 09:01:14'),
(31, 'jermaintelan12@gmail.com', '154577', 'login', '2026-08-29 17:11:14', 0, '2026-08-29 09:01:14'),
(32, 'jermaintelan12@gmail.com', '603271', 'login', '2026-08-29 17:11:15', 0, '2026-08-29 09:01:15'),
(33, 'jermaintelan12@gmail.com', '751714', 'login', '2026-08-29 17:11:15', 0, '2026-08-29 09:01:15'),
(34, 'jermaintelan12@gmail.com', '763803', 'login', '2026-08-29 17:11:15', 0, '2026-08-29 09:01:15'),
(35, 'jermaintelan12@gmail.com', '705303', 'login', '2026-08-29 17:25:56', 1, '2026-08-29 09:15:56'),
(36, 'jermaintelan12@gmail.com', '418594', 'login', '2026-08-29 18:09:39', 0, '2026-08-29 09:59:39'),
(37, 'jermaintelan12@gmail.com', '187393', 'login', '2026-08-29 18:11:58', 0, '2026-08-29 10:01:58'),
(38, 'jermaintelan12@gmail.com', '511576', 'login', '2026-08-29 18:13:16', 0, '2026-08-29 10:03:16'),
(39, 'jermaintelan12@gmail.com', '685693', 'login', '2026-08-29 18:21:42', 0, '2026-08-29 10:11:42'),
(40, 'jermaintelan12@gmail.com', '166745', 'login', '2026-08-29 18:21:43', 0, '2026-08-29 10:11:43'),
(41, 'jermaintelan12@gmail.com', '748690', 'login', '2026-08-29 18:21:44', 0, '2026-08-29 10:11:44'),
(42, 'jermaintelan12@gmail.com', '366956', 'login', '2026-08-29 18:21:44', 0, '2026-08-29 10:11:44'),
(43, 'jermaintelan12@gmail.com', '247893', 'login', '2026-08-29 18:21:44', 0, '2026-08-29 10:11:44'),
(44, 'jermaintelan12@gmail.com', '472718', 'login', '2026-08-29 18:21:44', 0, '2026-08-29 10:11:44'),
(45, 'jermaintelan12@gmail.com', '435766', 'login', '2026-08-29 18:21:44', 0, '2026-08-29 10:11:44'),
(46, 'jermaintelan12@gmail.com', '827272', 'login', '2026-08-29 18:21:44', 0, '2026-08-29 10:11:44'),
(47, 'jermaintelan12@gmail.com', '278797', 'login', '2026-08-29 18:21:45', 0, '2026-08-29 10:11:45'),
(48, 'jermaintelan12@gmail.com', '898435', 'login', '2026-08-29 18:21:45', 0, '2026-08-29 10:11:45'),
(49, 'jermaintelan12@gmail.com', '963755', 'login', '2026-08-29 18:21:45', 0, '2026-08-29 10:11:45'),
(50, 'jermaintelan12@gmail.com', '531297', 'login', '2026-08-29 18:21:47', 0, '2026-08-29 10:11:47'),
(51, 'jermaintelan12@gmail.com', '786827', 'login', '2026-08-29 18:24:55', 0, '2026-08-29 10:14:55'),
(52, 'jermaintelan12@gmail.com', '402875', 'login', '2026-08-29 18:31:01', 0, '2026-08-29 10:21:01'),
(53, 'jermaintelan12@gmail.com', '417179', 'login', '2026-08-29 18:33:31', 0, '2026-08-29 10:23:31'),
(54, 'jermaintelan12@gmail.com', '122564', 'login', '2026-08-29 18:37:22', 0, '2026-08-29 10:27:22'),
(55, 'jermaintelan12@gmail.com', '616237', 'login', '2026-08-29 18:45:43', 0, '2026-08-29 10:35:43'),
(56, 'jermaintelan12@gmail.com', '836264', 'login', '2026-08-29 18:45:45', 0, '2026-08-29 10:35:45'),
(57, 'jermaintelan12@gmail.com', '881341', 'login', '2026-08-29 18:45:45', 0, '2026-08-29 10:35:45'),
(58, 'jermaintelan12@gmail.com', '520555', 'login', '2026-08-29 18:45:45', 0, '2026-08-29 10:35:45'),
(59, 'jermaintelan12@gmail.com', '179253', 'login', '2026-08-29 18:45:46', 0, '2026-08-29 10:35:46'),
(60, 'jermaintelan12@gmail.com', '455951', 'login', '2026-08-29 18:45:46', 0, '2026-08-29 10:35:46'),
(61, 'jermaintelan12@gmail.com', '406273', 'login', '2026-08-29 18:45:46', 0, '2026-08-29 10:35:46'),
(62, 'jermaintelan12@gmail.com', '712655', 'login', '2026-08-29 18:45:46', 0, '2026-08-29 10:35:46'),
(63, 'jermaintelan12@gmail.com', '352742', 'login', '2026-08-29 18:45:46', 0, '2026-08-29 10:35:46'),
(64, 'jermaintelan12@gmail.com', '246886', 'login', '2026-08-29 18:45:46', 0, '2026-08-29 10:35:46'),
(65, 'jermaintelan12@gmail.com', '979042', 'login', '2026-08-29 18:45:46', 0, '2026-08-29 10:35:46'),
(66, 'jermaintelan12@gmail.com', '265406', 'login', '2026-08-29 18:50:50', 0, '2026-08-29 10:40:50'),
(67, 'jermaintelan12@gmail.com', '998853', 'login', '2026-08-29 18:50:50', 0, '2026-08-29 10:40:50'),
(68, 'jermaintelan12@gmail.com', '910728', 'login', '2026-08-29 18:50:51', 0, '2026-08-29 10:40:51'),
(69, 'jermaintelan12@gmail.com', '450839', 'login', '2026-08-29 18:50:51', 0, '2026-08-29 10:40:51'),
(70, 'jermaintelan12@gmail.com', '511209', 'login', '2026-08-29 18:50:53', 0, '2026-08-29 10:40:53'),
(71, 'jermaintelan12@gmail.com', '365875', 'login', '2026-08-29 18:53:20', 0, '2026-08-29 10:43:20'),
(72, 'jermaintelan12@gmail.com', '988039', 'login', '2026-08-29 18:53:21', 0, '2026-08-29 10:43:21'),
(73, 'jermaintelan12@gmail.com', '531335', 'login', '2026-08-29 18:53:21', 0, '2026-08-29 10:43:21'),
(74, 'jermaintelan12@gmail.com', '498314', 'login', '2026-08-29 18:53:22', 0, '2026-08-29 10:43:22'),
(75, 'jermaintelan12@gmail.com', '970659', 'login', '2026-08-29 18:53:22', 0, '2026-08-29 10:43:22'),
(76, 'jermaintelan12@gmail.com', '877012', 'login', '2026-08-29 18:53:22', 0, '2026-08-29 10:43:22'),
(77, 'jermaintelan12@gmail.com', '962353', 'login', '2026-08-29 18:53:22', 0, '2026-08-29 10:43:22'),
(78, 'jermaintelan12@gmail.com', '301306', 'login', '2026-08-29 18:53:22', 0, '2026-08-29 10:43:22'),
(79, 'jermaintelan12@gmail.com', '800568', 'login', '2026-08-29 18:53:22', 0, '2026-08-29 10:43:22'),
(80, 'jermaintelan12@gmail.com', '100020', 'login', '2026-08-29 18:53:22', 0, '2026-08-29 10:43:22'),
(81, 'jermaintelan12@gmail.com', '772171', 'login', '2026-08-29 18:53:23', 0, '2026-08-29 10:43:23'),
(82, 'jermaintelan12@gmail.com', '623356', 'login', '2026-08-29 18:53:23', 0, '2026-08-29 10:43:23'),
(83, 'jermaintelan12@gmail.com', '363578', 'login', '2026-08-29 18:59:56', 0, '2026-08-29 10:49:56'),
(84, 'jermaintelan12@gmail.com', '157373', 'login', '2026-08-29 18:59:57', 0, '2026-08-29 10:49:57'),
(85, 'jermaintelan12@gmail.com', '276798', 'login', '2026-08-29 18:59:57', 0, '2026-08-29 10:49:57'),
(86, 'jermaintelan12@gmail.com', '275510', 'login', '2026-08-29 18:59:57', 0, '2026-08-29 10:49:57'),
(87, 'jermaintelan12@gmail.com', '442080', 'login', '2026-08-29 18:59:59', 0, '2026-08-29 10:49:59'),
(88, 'jermaintelan12@gmail.com', '231668', 'login', '2026-08-29 19:00:00', 0, '2026-08-29 10:50:00'),
(89, 'jermaintelan12@gmail.com', '280613', 'login', '2026-08-29 19:00:00', 0, '2026-08-29 10:50:00'),
(90, 'jermaintelan12@gmail.com', '754669', 'login', '2026-08-29 19:00:00', 0, '2026-08-29 10:50:00'),
(91, 'jermaintelan12@gmail.com', '371149', 'login', '2026-08-29 19:00:00', 0, '2026-08-29 10:50:00'),
(92, 'jermaintelan12@gmail.com', '214143', 'login', '2026-08-29 19:00:00', 0, '2026-08-29 10:50:00'),
(93, 'jermaintelan12@gmail.com', '395285', 'login', '2026-08-29 19:00:04', 0, '2026-08-29 10:50:04'),
(94, 'jermaintelan12@gmail.com', '582991', 'login', '2026-08-29 19:00:05', 0, '2026-08-29 10:50:05'),
(95, 'jermaintelan12@gmail.com', '595132', 'login', '2026-08-29 19:00:05', 0, '2026-08-29 10:50:05'),
(96, 'jermaintelan12@gmail.com', '477703', 'login', '2026-08-29 19:00:51', 0, '2026-08-29 10:50:51'),
(97, 'jermaintelan12@gmail.com', '991706', 'login', '2026-08-29 19:00:52', 0, '2026-08-29 10:50:52'),
(98, 'jermaintelan12@gmail.com', '469962', 'login', '2026-08-29 19:00:52', 0, '2026-08-29 10:50:52'),
(99, 'jermaintelan12@gmail.com', '746225', 'login', '2026-08-29 19:00:52', 0, '2026-08-29 10:50:52'),
(100, 'jermaintelan12@gmail.com', '193490', 'login', '2026-08-29 19:00:52', 0, '2026-08-29 10:50:52'),
(101, 'jermaintelan12@gmail.com', '665557', 'login', '2026-08-29 19:01:18', 0, '2026-08-29 10:51:18'),
(102, 'jermaintelan12@gmail.com', '781198', 'login', '2026-08-29 19:01:18', 0, '2026-08-29 10:51:18'),
(103, 'jermaintelan12@gmail.com', '453575', 'login', '2026-08-29 19:01:18', 0, '2026-08-29 10:51:18'),
(104, 'jermaintelan12@gmail.com', '991015', 'login', '2026-08-29 19:01:18', 0, '2026-08-29 10:51:18'),
(105, 'jermaintelan12@gmail.com', '348043', 'login', '2026-08-29 19:01:19', 0, '2026-08-29 10:51:19'),
(106, 'jermaintelan12@gmail.com', '605823', 'login', '2026-08-29 19:01:19', 0, '2026-08-29 10:51:19'),
(107, 'jermaintelan12@gmail.com', '538388', 'login', '2026-08-29 19:01:19', 0, '2026-08-29 10:51:19'),
(108, 'jermaintelan12@gmail.com', '165526', 'login', '2026-08-29 19:01:19', 0, '2026-08-29 10:51:19'),
(109, 'jermaintelan12@gmail.com', '853886', 'login', '2026-08-29 19:01:19', 0, '2026-08-29 10:51:19'),
(110, 'jermaintelan12@gmail.com', '386118', 'login', '2026-08-29 19:01:19', 0, '2026-08-29 10:51:19'),
(111, 'jermaintelan12@gmail.com', '702221', 'login', '2026-08-29 19:01:19', 0, '2026-08-29 10:51:19'),
(112, 'jermaintelan12@gmail.com', '274910', 'login', '2026-08-29 19:01:20', 0, '2026-08-29 10:51:20'),
(113, 'jermaintelan12@gmail.com', '974071', 'login', '2026-08-29 19:04:08', 1, '2026-08-29 10:54:08'),
(114, 'jermaintelan12@gmail.com', '881701', 'login', '2026-08-29 19:05:06', 1, '2026-08-29 10:55:06'),
(115, 'jermaintelan12@gmail.com', '506574', 'login', '2026-08-29 19:11:07', 1, '2026-08-29 11:01:07'),
(116, 'jermaintelan12@gmail.com', '309693', 'login', '2026-08-29 19:22:50', 1, '2026-08-29 11:12:50'),
(117, 'jermaintelan12@gmail.com', '536955', 'login', '2026-08-30 09:42:04', 1, '2026-08-30 01:32:04'),
(118, 'jermaintelan12@gmail.com', '703649', 'login', '2026-08-30 09:50:46', 1, '2026-08-30 01:40:46'),
(119, 'jermaintelan12@gmail.com', '975099', 'login', '2026-08-30 10:28:56', 1, '2026-08-30 02:18:56'),
(120, 'jermaintelan12@gmail.com', '146714', 'login', '2026-08-30 10:30:45', 1, '2026-08-30 02:20:45'),
(121, 'jermaintelan12@gmail.com', '988586', 'login', '2026-09-06 09:31:05', 0, '2026-09-06 01:21:05'),
(122, 'jermaintelan12@gmail.com', '214837', 'login', '2026-09-06 09:36:27', 1, '2026-09-06 01:26:27'),
(123, 'jermaintelan12@gmail.com', '453680', 'login', '2026-09-06 10:33:01', 1, '2026-09-06 02:23:01'),
(124, 'xensuaqt@gmail.com', '493125', 'login', '2026-09-06 10:35:21', 1, '2026-09-06 02:25:21'),
(125, 'jermaintelan12@gmail.com', '365092', 'login', '2026-09-06 10:37:13', 1, '2026-09-06 02:27:13'),
(126, 'xensuaqt@gmail.com', '325163', 'login', '2026-09-06 10:55:56', 0, '2026-09-06 02:45:56'),
(127, 'jermaintelan12@gmail.com', '396443', 'login', '2026-09-06 11:06:44', 1, '2026-09-06 02:56:44'),
(128, 'jermaintelan12@gmail.com', '722212', 'login', '2026-09-08 20:49:25', 1, '2026-09-08 12:39:25'),
(129, 'jermaintelan12@gmail.com', '175395', 'login', '2026-09-08 21:25:31', 1, '2026-09-08 13:15:31'),
(130, 'jermaintelan12@gmail.com', '632026', 'login', '2026-09-08 21:28:21', 1, '2026-09-08 13:18:21'),
(131, 'jermaintelan12@gmail.com', '368972', 'login', '2026-09-08 21:38:23', 1, '2026-09-08 13:28:23'),
(132, 'jermaintelan12@gmail.com', '990604', 'login', '2026-09-08 21:51:54', 1, '2026-09-08 13:41:54'),
(133, 'xensuaqt@gmail.com', '737419', 'login', '2026-09-08 21:54:16', 1, '2026-09-08 13:44:16'),
(134, 'jermaintelan12@gmail.com', '162802', 'login', '2026-09-13 13:37:51', 1, '2026-09-13 05:27:51'),
(135, 'jermaintelan12@gmail.com', '711797', 'login', '2026-09-20 09:07:35', 1, '2026-09-20 00:57:35'),
(136, 'jermaintelan12@gmail.com', '611259', 'login', '2026-09-22 11:50:03', 1, '2026-09-22 03:40:03');

-- --------------------------------------------------------

--
-- Table structure for table `announcements`
--

CREATE TABLE `announcements` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL DEFAULT 'General Advisory',
  `created_by` int(11) DEFAULT NULL,
  `content` text NOT NULL,
  `banner_image` varchar(255) DEFAULT NULL,
  `status` enum('published','draft','archived') DEFAULT 'published',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `announcements`
--

INSERT INTO `announcements` (`id`, `title`, `category`, `created_by`, `content`, `banner_image`, `status`, `created_at`) VALUES
(1, 'Community Clean-Up & Anti-Dengue Operation', 'Health & Sanitation', NULL, 'Join us this Saturday for our barangay-wide clean-up and misting operation. Assembly is at 7:00 AM at the Barangay Hall grounds.', NULL, 'published', '2026-08-27 13:04:58'),
(2, 'Online Document Request & Tracking Notice', 'Public Service', NULL, 'Residents can now request clearances, certificates, and permits online. Use your Tracking ID to monitor request progress in real-time.', NULL, 'published', '2026-08-27 13:04:58'),
(3, 'Free Government Clearances for First-Time Jobseekers (RA 11261)', 'Youth & Employment', NULL, 'Under Republic Act 11261, first-time jobseekers can get free barangay certifications and clearances. Apply through the online document portal.', NULL, 'published', '2026-08-27 13:04:58'),
(5, 'test test', 'general', 1, 'test', NULL, 'published', '2026-08-29 11:14:27'),
(6, 'test 2', 'advisory', 1, 'test', NULL, 'published', '2026-08-30 01:41:16');

-- --------------------------------------------------------

--
-- Table structure for table `blotters_complaints`
--

CREATE TABLE `blotters_complaints` (
  `id` int(11) NOT NULL,
  `case_no` varchar(50) NOT NULL,
  `user_id` int(11) NOT NULL,
  `complainant_name` varchar(150) NOT NULL,
  `respondent_name` varchar(150) NOT NULL,
  `incident_type` varchar(100) NOT NULL,
  `incident_date` date NOT NULL,
  `incident_location` varchar(255) NOT NULL,
  `narrative` text NOT NULL,
  `status` enum('pending_hearing','mediation','resolved','referred_to_police','dismissed') DEFAULT 'pending_hearing',
  `hearing_date` datetime DEFAULT NULL,
  `settlement_details` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `document_requests`
--

CREATE TABLE `document_requests` (
  `id` int(11) NOT NULL,
  `reference_no` varchar(50) NOT NULL,
  `user_id` int(11) NOT NULL,
  `doc_type` varchar(100) NOT NULL,
  `doc_name` varchar(150) DEFAULT NULL,
  `purpose` varchar(255) NOT NULL,
  `copies` int(11) DEFAULT 1,
  `notes` text DEFAULT NULL,
  `attachment_path` varchar(255) DEFAULT NULL,
  `id_ocr_text` text DEFAULT NULL,
  `id_ocr_status` varchar(30) DEFAULT NULL,
  `id_address` varchar(255) DEFAULT NULL,
  `id_last_name` varchar(100) DEFAULT NULL,
  `id_middle_name` varchar(100) DEFAULT NULL,
  `id_first_name` varchar(100) DEFAULT NULL,
  `fee_amount` decimal(10,2) DEFAULT 0.00,
  `payment_status` enum('unpaid','paid','free','waived') DEFAULT 'unpaid',
  `status` enum('pending','processing','ready_for_pickup','picked_up','completed','rejected','cancelled') DEFAULT 'pending',
  `pickup_date` date DEFAULT NULL,
  `admin_remarks` text DEFAULT NULL,
  `qr_token` varchar(64) DEFAULT NULL,
  `picked_up_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `document_requests`
--

INSERT INTO `document_requests` (`id`, `reference_no`, `user_id`, `doc_type`, `doc_name`, `purpose`, `copies`, `notes`, `attachment_path`, `id_ocr_text`, `id_ocr_status`, `id_address`, `id_last_name`, `id_middle_name`, `id_first_name`, `fee_amount`, `payment_status`, `status`, `pickup_date`, `admin_remarks`, `qr_token`, `picked_up_at`, `created_at`, `updated_at`) VALUES
(1, 'REQ-2026-B46531', 1, 'barangay-clearance', 'Barangay Clearance', 'Local Employment', 1, '', 'uploads/requirements/req_1_1787837339.jpg', NULL, NULL, NULL, NULL, NULL, NULL, 50.00, 'unpaid', 'picked_up', '2026-09-05', 'Please Bring 1 valid Id upon pick up', '2f4d4126d6ca171594dade8befbcf5d4dc2d3e36a9e1a5ba906c6cfae25b5f72', '2026-09-08 21:07:16', '2026-08-27 13:28:59', '2026-09-08 13:07:16'),
(3, 'REQ-2026-36C280', 7, 'barangay-clearance', 'Barangay Clearance', 'Local Employment', 1, '', 'uploads/requirements/req_7_1788057283.jpg', NULL, NULL, NULL, NULL, NULL, NULL, 50.00, 'unpaid', 'pending', NULL, NULL, NULL, NULL, '2026-08-30 02:34:43', '2026-08-30 02:34:43'),
(4, 'REQ-2026-22CE25', 1, 'business-clearance', 'Barangay Business Clearance / Permit', 'Business Registration', 1, '', 'uploads/requirements/req_1_1788873010.png', NULL, NULL, NULL, NULL, NULL, NULL, 200.00, 'unpaid', 'picked_up', '2026-09-10', '', '37a692110b7c1d99b14cab82ad5c968539d0348cdfde3eb6', '2026-09-08 21:16:25', '2026-09-08 13:10:10', '2026-09-08 13:16:25'),
(5, 'REQ-2026-C620C5', 1, 'first-time-jobseeker', 'First Time Jobseeker Certificate (RA 11261)', 'Local Employment', 1, '', 'uploads/requirements/req_1_1788873548.png', NULL, NULL, NULL, NULL, NULL, NULL, 0.00, 'free', 'picked_up', NULL, '', '1fa01587f32af8a3dcfd6ceaaa57ad1a6b5c9a3d24117f5b', '2026-09-08 21:48:17', '2026-09-08 13:19:08', '2026-09-08 13:48:17'),
(6, 'REQ-2026-F9EC0D', 1, 'barangay-clearance', 'Barangay Clearance', 'Local Employment', 1, '', 'uploads/requirements/req_1_1789821311.png', NULL, NULL, NULL, NULL, NULL, NULL, 50.00, 'unpaid', 'pending', NULL, NULL, NULL, NULL, '2026-09-19 12:35:11', '2026-09-19 12:35:11'),
(7, 'REQ-2026-3A9FA5', 1, 'barangay-clearance', 'Barangay Clearance', 'Local Employment', 1, '', 'uploads/requirements/req_1_1789821427.png', NULL, NULL, NULL, NULL, NULL, NULL, 50.00, 'unpaid', 'pending', NULL, NULL, NULL, NULL, '2026-09-19 12:37:07', '2026-09-19 12:37:07'),
(8, 'REQ-2026-58FFDA', 1, 'barangay-clearance', 'Barangay Clearance', 'Police / NBI Clearance', 1, '', 'uploads/requirements/req_1_1789825957.jpg', NULL, NULL, NULL, NULL, NULL, NULL, 50.00, 'unpaid', 'pending', NULL, NULL, NULL, NULL, '2026-09-19 13:52:37', '2026-09-19 13:52:37'),
(9, 'REQ-2026-5EFEED', 1, 'certificate-of-indigency', 'Certificate of Indigency', 'Local Employment', 1, '', 'uploads/requirements/req_1_1789863861.jpg', 'IA ANA Lr 5 a SiN\r\na REPUBLIKA NG PILIPINAS ;\r\n[a Republic of the Philippines [=\r\nBd PAMBANSANG PAGKAKAKILANLAN Q@ i\r\n© 4983-4276 3170+ 714 Oy a\r\n577 / itn i ~ Apelyido/Last Name | dh 1 a\r\ni Mga Pangalan/Given Names FET 2 ih\r\nPOS JERMAIN ii %\r\nhi Gio Gitnang Apelyido/Middle Name\r\nib MACATUGGAL\r\na i Ha isa ng Kapanganakan/Date of Birth\r\nam EE EPTEMBER 10, 2005\r\nTirahan/Address: A gal ! 7 77 k \\ PH L\r\nBLOCK 31 LOT 43 TOWERVILLE PH:6%, GAYA-GAYA, CITY OF ©\r\nSAN JOSE DEL MONTE, BULACAN Z jo Eo', 'verified', 'BLOCK 31 LOT 43 TOWERVILLE PHASE6G, GAYA-GAYA, CITY OF SJDM BULACAN', 'telan', 'Macatuggal', 'jermain', 0.00, 'free', 'picked_up', NULL, '', '910cebd9e8770251638a0b08608116597e757f199f1714fa', '2026-09-20 08:58:53', '2026-09-20 00:24:21', '2026-09-20 00:58:53'),
(10, 'REQ-2026-266730', 1, 'barangay-clearance', 'Barangay Clearance', 'School / Scholarship Enrollment', 1, '', 'uploads/requirements/req_1_1789865570.jpg', 'he gm\r\nE\r\ni\r\npy\r\n#3 v\r\n4 +4 =\r\n0»\r\n» Zo\r\n4983-4276-2170-4714\r\na a\r\na ELAN\r\ni ¥\r\n= po JERMAIN Z\r\na 50\r\nls\r\nMACATUGGAL\r\ny SEPTEMBER t= 2055\r\n| SAN JOSE DEL MONTE Bis ACs z\r\n] Ga rg\r\nFrain Rs i iE ij\r\nCla he RE ry\r\nA Rae gi Foy\r\ney ve : :\r\nWENN y Sa', 'verified', 'blk 31 lot 43 phase 6g sjdm bulacan', 'Telan', 'Macatuggal', 'Jermain', 50.00, 'unpaid', 'picked_up', NULL, '', '19f057b49bef92dd462b772049951577ce76f57eee991e02', '2026-09-20 08:56:10', '2026-09-20 00:52:50', '2026-09-20 00:56:10'),
(11, 'REQ-2026-B5EED2', 1, 'barangay-clearance', 'Barangay Clearance', 'Local Employment', 1, '', 'uploads/requirements/req_1_1790048379.jpg', ':\r\nLIKA NG PILIPINAS i\r\n5 f the Philippines [N\r\n© MBANSANG PAGKAKAKILANLAN (Q\r\nbec. i hilippine Identification Care Hi adit” |\r\n983-4276-3170-4714\r\nHh Apelyido/Last/N\r\ni TELAN\r\nPa Um Mga Pangalan\r\n- ps JERMAIN A\r\n——. Githang Apelyido/Midu(e Name\r\n- MACATUGGAL\r\nInk Pitsa ng Kapanigahakan/Date of Birth\r\noh SEPTEMBER 10, 2005 11\r\nhan/Addrest 77 9\r\nan/Address 1 Al / 7 1\r\n51 LOT 43 TOWERVILLE PRES. GAYA-GAYA, CITY OF e\r\nOSE DEL MONTE, BULACAN 7 ©\r\nTh a', 'verified', '51 LOT 43 TOWERVILLE PRES. GAYA-GAYA, CITY OF e', 'oh SEPTEMBER 10', '11', '2005', 50.00, 'unpaid', 'pending', NULL, NULL, NULL, NULL, '2026-09-22 03:39:39', '2026-09-22 03:39:39'),
(12, 'REQ-2026-A9773F', 9, 'barangay-clearance', 'Barangay Clearance', 'School / Scholarship Enrollment', 1, '', 'uploads/requirements/req_9_1790729706.jpg', 'IA ANA Lr 5 a SiN\r\na REPUBLIKA NG PILIPINAS ;\r\n[a Republic of the Philippines [=\r\nBd PAMBANSANG PAGKAKAKILANLAN Q@ i\r\n© 4983-4276 3170+ 714 Oy a\r\n577 / itn i ~ Apelyido/Last Name | dh 1 a\r\ni Mga Pangalan/Given Names FET 2 ih\r\nPOS JERMAIN ii %\r\nhi Gio Gitnang Apelyido/Middle Name\r\nib MACATUGGAL\r\na i Ha isa ng Kapanganakan/Date of Birth\r\nam EE EPTEMBER 10, 2005\r\nTirahan/Address: A gal ! 7 77 k \\ PH L\r\nBLOCK 31 LOT 43 TOWERVILLE PH:6%, GAYA-GAYA, CITY OF ©\r\nSAN JOSE DEL MONTE, BULACAN Z jo Eo', 'verified', 'BLOCK 31 LOT 43 TOWERVILLE PHG, GAYA-GAYA, CITY OF SJDM', 'Telan', 'Macatuggal', 'Jermain', 50.00, 'unpaid', 'pending', NULL, NULL, NULL, NULL, '2026-09-30 00:55:06', '2026-09-30 00:55:06');

-- --------------------------------------------------------

--
-- Table structure for table `document_types`
--

CREATE TABLE `document_types` (
  `id` int(11) NOT NULL,
  `code` varchar(50) NOT NULL,
  `name` varchar(150) NOT NULL,
  `category` varchar(100) NOT NULL DEFAULT 'Certifications',
  `icon` varchar(10) NOT NULL DEFAULT '?',
  `fee_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `is_free` tinyint(1) NOT NULL DEFAULT 0,
  `processing_time` varchar(50) NOT NULL DEFAULT '1-2 Business Days',
  `validity` varchar(50) NOT NULL DEFAULT '6 Months',
  `description` text NOT NULL,
  `requirements` text NOT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `document_types`
--

INSERT INTO `document_types` (`id`, `code`, `name`, `category`, `icon`, `fee_amount`, `is_free`, `processing_time`, `validity`, `description`, `requirements`, `status`, `created_at`) VALUES
(1, 'barangay-clearance', 'Barangay Clearance', 'Clearances & Certifications', '🛡️', 50.00, 0, '1 - 2 Business Days', '6 Months', 'Certifies that the resident is in good standing with no pending blotter complaints.', 'Valid Gov ID; Community Tax Certificate (Cedula); Proof of Residency', 'active', '2026-08-27 13:04:58'),
(2, 'certificate-of-residency', 'Certificate of Residency', 'Clearances & Certifications', '🏠', 50.00, 0, '1 - 2 Business Days', '6 Months', 'Official proof of active residency within the barangay.', 'Valid Gov ID; Recent Utility Billing Statement; Minimum 6 months residency', 'active', '2026-08-27 13:04:58'),
(3, 'certificate-of-indigency', 'Certificate of Indigency', 'Clearances & Certifications', '🤝', 0.00, 1, '1 - 2 Business Days', '3 - 6 Months', 'For financially underprivileged residents to avail of government medical and financial aid.', 'Valid Gov ID; Proof of Income / No Income; Purok Leader Endorsement', 'active', '2026-08-27 13:04:58'),
(4, 'first-time-jobseeker', 'First Time Jobseeker Certificate (RA 11261)', 'Employment & Identification', '🎓', 0.00, 1, '1 Business Day', '1 Year', 'Waives government clearance fees for first-time job applicants.', 'Valid ID or School ID; Signed Oath of Undertaking; Proof of Residency', 'active', '2026-08-27 13:04:58'),
(5, 'barangay-id', 'Barangay Resident ID Card', 'Employment & Identification', '🪪', 100.00, 0, '2 - 3 Business Days', '1 Year', 'Official resident photo identification card issued by the barangay.', 'Valid ID or PSA Birth Certificate; Proof of Billing; 2x2 ID Photo', 'active', '2026-08-27 13:04:58'),
(6, 'business-clearance', 'Barangay Business Clearance / Permit', 'Business & Permits', '🏬', 200.00, 0, '2 - 3 Business Days', 'Annual (Dec 31)', 'Prerequisite clearance for Mayor\'s Business Permit and commercial operations.', 'DTI or SEC Registration; Lease Contract or Title; Valid ID of Owner', 'active', '2026-08-27 13:04:58'),
(7, 'good-moral', 'Certificate of Good Moral Character', 'Clearances & Certifications', '⭐', 50.00, 0, '1 - 2 Business Days', '6 Months', 'Certifies good moral standing for school admissions and employment.', 'Valid Gov ID; Cedula or Barangay Clearance; Proof of Residency', 'active', '2026-08-27 13:04:58'),
(8, 'cohabitation', 'Certificate of Cohabitation (Live-In)', 'Clearances & Certifications', '💍', 100.00, 0, '2 - 3 Business Days', '6 Months', 'Certifies that an unmarried couple lives together for civil union or health insurance.', 'Valid IDs of both partners; Joint Affidavit signed by 2 witnesses; Proof of Address', 'active', '2026-08-27 13:04:58'),
(9, 'low-income', 'Certificate of Low Income', 'Clearances & Certifications', '📊', 0.00, 1, '1 - 2 Business Days', '6 Months', 'Certifies family low-income bracket for scholarship and 4Ps grants.', 'Valid ID; Payslip or Affidavit of Low Income; Proof of Residency', 'active', '2026-08-27 13:04:58'),
(10, 'solo-parent', 'Solo Parent Endorsement / Certification', 'Clearances & Certifications', '👨‍👧', 0.00, 1, '1 - 2 Business Days', '1 Year', 'Endorsement for City Social Welfare (CSWD) Solo Parent ID.', 'Valid ID; Birth Certificate of Children; Death Cert of Spouse / CENOMAR; Purok Certification', 'active', '2026-08-27 13:04:58'),
(11, 'construction-permit', 'Barangay Construction / Renovation Permit', 'Business & Permits', '🏗️', 300.00, 0, '3 - 5 Business Days', 'Project Duration', 'Permit before building, fencing, excavation, or house renovations.', 'Building Plan/Sketch; Land Title/Deed of Sale; Valid ID of Owner; Neighbor Consent', 'active', '2026-08-27 13:04:58'),
(12, 'guardianship', 'Certificate of Guardianship', 'Clearances & Certifications', '👶', 50.00, 0, '1 - 2 Business Days', '6 Months', 'Certifies appointed legal custody over a minor dependent.', 'Valid ID of Guardian; PSA Birth Certificate of Minor; Authorization from Parents / OFW SPA', 'active', '2026-08-27 13:04:58');

-- --------------------------------------------------------

--
-- Table structure for table `email_verifications`
--

CREATE TABLE `email_verifications` (
  `id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `verification_code` varchar(6) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `expires_at` timestamp NULL DEFAULT NULL,
  `is_verified` tinyint(4) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `email_verifications`
--

INSERT INTO `email_verifications` (`id`, `email`, `verification_code`, `created_at`, `expires_at`, `is_verified`) VALUES
(2, 'jermaintelan12@gmail.com', '299311', '2026-08-25 12:55:37', '2026-08-25 07:05:37', 1),
(4, 'ajzysardenia@gmail.com', '920805', '2026-08-29 07:28:19', '2026-08-29 01:38:19', 1),
(5, 'genniamaeflorida06@gmail.com', '619699', '2026-08-29 07:37:16', '2026-08-29 01:47:16', 1),
(6, 'joevanietelan1@gmail.com', '140777', '2026-08-29 11:09:49', '2026-08-29 05:19:49', 1),
(8, 'telanjermain4@gmail.com', '695823', '2026-08-30 02:02:41', '2026-08-29 20:12:41', 0),
(11, 'rafelatelan@gmail.com', '267174', '2026-08-30 02:20:12', '2026-08-29 20:30:12', 1),
(13, 'xensuaqt@gmail.com', '542657', '2026-09-30 00:49:54', '2026-09-29 18:59:54', 1);

-- --------------------------------------------------------

--
-- Table structure for table `identity_verifications`
--

CREATE TABLE `identity_verifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `verification_session_id` varchar(128) NOT NULL,
  `id_verification_status` varchar(30) NOT NULL DEFAULT 'pending',
  `liveness_status` varchar(30) NOT NULL DEFAULT 'pending',
  `face_match_status` varchar(30) NOT NULL DEFAULT 'pending',
  `overall_status` varchar(30) NOT NULL DEFAULT 'pending',
  `verification_reason` text DEFAULT NULL,
  `attempt_count` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `verified_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `identity_verifications`
--

INSERT INTO `identity_verifications` (`id`, `user_id`, `verification_session_id`, `id_verification_status`, `liveness_status`, `face_match_status`, `overall_status`, `verification_reason`, `attempt_count`, `created_at`, `updated_at`, `verified_at`) VALUES
(1, 1, 'iv_0300050b8359c59dfa76c873', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:27:24', '2026-09-19 21:27:24', '2026-09-19 21:27:24'),
(2, 1, 'iv_5390375b89d4d809a0d57ef0', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:37:50', '2026-09-19 21:37:50', '2026-09-19 21:37:50'),
(3, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:51:13', '2026-09-19 21:51:31', '2026-09-19 21:51:31'),
(5, 1, 'iv_19622863b22a7b5c0fc325f8', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:53:42', '2026-09-19 21:57:12', '2026-09-19 21:57:12'),
(7, 1, 'iv_c5762bb1bf7cd66c5e5e6152', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:17:59', '2026-09-20 08:17:59', '2026-09-20 08:17:59'),
(8, 1, 'iv_bf48919f02c60d8f10c159bd', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:21:25', '2026-09-20 08:22:41', '2026-09-20 08:22:41'),
(10, 1, 'iv_4e1d17478f31c3439969bb64', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:23:35', '2026-09-20 08:23:35', '2026-09-20 08:23:35'),
(11, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:48:48', '2026-09-20 08:51:20', '2026-09-20 08:51:20'),
(13, 1, 'iv_5d9dace64073fd40fa73084c', 'verified', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-22 11:39:20', '2026-09-22 11:39:20', '2026-09-22 11:39:20'),
(14, 9, 'iv_defc2a7e0ff699101a9ba784', 'verified', 'verified', 'verified', 'verified', 'Registration ID, current request ID, and live face matched after liveness challenges.', 0, '2026-09-30 08:51:29', '2026-09-30 08:51:29', '2026-09-30 08:51:29'),
(15, 9, 'iv_d16aabd0f132a434a4f9b076', 'verified', 'verified', 'verified', 'verified', 'Registration ID, current request ID, and live face matched after liveness challenges.', 0, '2026-09-30 09:06:25', '2026-09-30 09:07:10', '2026-09-30 09:07:10');

-- --------------------------------------------------------

--
-- Table structure for table `identity_verification_events`
--

CREATE TABLE `identity_verification_events` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `verification_session_id` varchar(128) NOT NULL,
  `action` varchar(80) NOT NULL,
  `result` varchar(30) NOT NULL DEFAULT 'pending',
  `details` text DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `identity_verification_events`
--

INSERT INTO `identity_verification_events` (`id`, `user_id`, `verification_session_id`, `action`, `result`, `details`, `created_at`) VALUES
(1, 1, 'iv_49a6b910a593471da6b4fe8e', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:37:17'),
(2, 1, 'iv_a7909ab1c6d4013ee91e7afc', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:41:44'),
(3, 1, 'iv_dd8874b3206bda39a07f8a60', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:04'),
(4, 1, 'iv_d92dc9ba55878853a9d65c85', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:07'),
(5, 1, 'iv_d4619d338e9b7e45a147703b', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:16'),
(6, 1, 'iv_6ec6583bfe8a061348b394b8', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:16'),
(7, 1, 'iv_325ea16786b99466bb26c888', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:17'),
(8, 1, 'iv_0d7b406c93afe4019c3a72c0', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:17'),
(9, 1, 'iv_c8857c3a6e294e00837a1ef3', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:18'),
(10, 1, 'iv_ccdd843b707293269d71f490', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:18'),
(11, 1, 'iv_9dfe94026015899d2078bb6c', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:19'),
(12, 1, 'iv_b69bde85e816a6b6e236b1f2', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:19'),
(13, 1, 'iv_194c70f3e6499ad52acb0233', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:20'),
(14, 1, 'iv_da23f1d6913ceb4690563977', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:20'),
(15, 1, 'iv_c4639a755a0f6cfb35411231', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:43:21'),
(16, 1, 'iv_7552c97676f9c76289f13a07', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:44:09'),
(17, 1, 'iv_728b12a0eb0b43c5df34d93f', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:45:09'),
(18, 1, 'iv_dd1debc6e808437c271078d4', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:45:11'),
(19, 1, 'iv_02bf7a471340e74813a64cae', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 20:45:12'),
(20, 1, 'iv_e27987cf4230d1385b9188df', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:01:07'),
(21, 1, 'iv_2065ff21a8192a599da121ac', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:01:10'),
(22, 1, 'iv_d045dceb81da8d12213193f1', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:01:16'),
(23, 1, 'iv_355d7911ce8d28a036c9c7a4', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:01:35'),
(24, 1, 'iv_22d192f8c8e6b52cb4df1290', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:04:40'),
(25, 1, 'iv_eea27c69eda567bd7dd4af61', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:16:23'),
(26, 1, 'iv_bfb6bae1b7a564a9c9638d06', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:17:04'),
(27, 1, 'iv_c84ff26f3e9a98bb595d0ea6', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:21:05'),
(28, 1, 'iv_c84ff26f3e9a98bb595d0ea6', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:21:09'),
(29, 1, 'iv_c84ff26f3e9a98bb595d0ea6', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:21:45'),
(30, 1, 'iv_0300050b8359c59dfa76c873', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:25:21'),
(31, 1, 'iv_0300050b8359c59dfa76c873', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:25:24'),
(32, 1, 'iv_0300050b8359c59dfa76c873', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:25:41'),
(33, 1, 'iv_0300050b8359c59dfa76c873', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:26:55'),
(34, 1, 'iv_0300050b8359c59dfa76c873', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-19 21:27:24'),
(35, 1, 'iv_0300050b8359c59dfa76c873', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:27:30'),
(36, 1, 'iv_476e0e70476967dade84972b', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:29:09'),
(37, 1, 'iv_476e0e70476967dade84972b', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:29:28'),
(38, 1, 'iv_476e0e70476967dade84972b', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:29:46'),
(39, 1, 'iv_476e0e70476967dade84972b', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-19 21:30:20'),
(40, 1, 'iv_476e0e70476967dade84972b', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:31:02'),
(41, 1, 'iv_476e0e70476967dade84972b', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:33:57'),
(42, 1, 'iv_5390375b89d4d809a0d57ef0', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:36:53'),
(43, 1, 'iv_5390375b89d4d809a0d57ef0', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:37:02'),
(44, 1, 'iv_5390375b89d4d809a0d57ef0', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-19 21:37:50'),
(45, 1, 'iv_5390375b89d4d809a0d57ef0', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-19 21:46:01'),
(46, 1, 'iv_5390375b89d4d809a0d57ef0', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:46:21'),
(47, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:49:10'),
(48, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-19 21:49:14'),
(49, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-19 21:49:22'),
(50, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:49:26'),
(51, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:49:43'),
(52, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-19 21:51:13'),
(53, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-19 21:51:31'),
(54, 1, 'iv_19622863b22a7b5c0fc325f8', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:52:48'),
(55, 1, 'iv_19622863b22a7b5c0fc325f8', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:53:28'),
(56, 1, 'iv_19622863b22a7b5c0fc325f8', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-19 21:53:42'),
(57, 1, 'iv_19622863b22a7b5c0fc325f8', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:54:13'),
(58, 1, 'iv_19622863b22a7b5c0fc325f8', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:54:22'),
(59, 1, 'iv_19622863b22a7b5c0fc325f8', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:57:02'),
(60, 1, 'iv_19622863b22a7b5c0fc325f8', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-19 21:57:12'),
(61, 1, 'iv_19622863b22a7b5c0fc325f8', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:57:28'),
(62, 1, 'iv_19622863b22a7b5c0fc325f8', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-19 21:58:16'),
(63, 1, 'iv_19622863b22a7b5c0fc325f8', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 21:59:46'),
(64, 1, 'iv_2fdf8546544d935ca5310753', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-19 21:59:57'),
(65, 1, 'iv_2fdf8546544d935ca5310753', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-19 22:00:04'),
(66, 1, 'iv_0ee908b41f57cd913482daaf', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 07:42:47'),
(67, 1, 'iv_044322ecb3b9c48942e5432d', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:12:05'),
(68, 1, 'iv_a58a61c2f377dcd2af90d02e', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:14:57'),
(69, 1, 'iv_c5762bb1bf7cd66c5e5e6152', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:17:39'),
(70, 1, 'iv_c5762bb1bf7cd66c5e5e6152', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:17:46'),
(71, 1, 'iv_c5762bb1bf7cd66c5e5e6152', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-20 08:17:59'),
(72, 1, 'iv_a0823beee5558a76821b1990', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:18:45'),
(73, 1, 'iv_0240b24344c10bca64f6fbef', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:18:56'),
(74, 1, 'iv_8a54ae1da4395e9efd567ad8', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:20:58'),
(75, 1, 'iv_bde934c3fce993c500e573b3', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:20:59'),
(76, 1, 'iv_ed2246c0adf7fe19a9244a71', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:20:59'),
(77, 1, 'iv_bf48919f02c60d8f10c159bd', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:21:04'),
(78, 1, 'iv_bf48919f02c60d8f10c159bd', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:21:09'),
(79, 1, 'iv_bf48919f02c60d8f10c159bd', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-20 08:21:25'),
(80, 1, 'iv_bf48919f02c60d8f10c159bd', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:21:55'),
(81, 1, 'iv_bf48919f02c60d8f10c159bd', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:22:31'),
(82, 1, 'iv_bf48919f02c60d8f10c159bd', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-20 08:22:41'),
(83, 1, 'iv_4e1d17478f31c3439969bb64', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:22:50'),
(84, 1, 'iv_4e1d17478f31c3439969bb64', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:23:23'),
(85, 1, 'iv_4e1d17478f31c3439969bb64', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-20 08:23:35'),
(86, 1, 'iv_578eb1ca5a3601334fb9f985', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:24:57'),
(87, 1, 'iv_9dd2217310cbba8e922c9641', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:28:36'),
(88, 1, 'iv_9dd2217310cbba8e922c9641', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-20 08:28:56'),
(89, 1, 'iv_77d9485dab26b1de44d6901f', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:36:56'),
(90, 1, 'iv_c3791d3cce6d8c623163aac9', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:39:17'),
(91, 1, 'iv_29c6a8c1fecd1a93a97987d4', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:40:42'),
(92, 1, 'iv_90b065439d857db0eb60f8f2', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:42:50'),
(93, 1, 'iv_96334904660663fa46bd5311', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:42:51'),
(94, 1, 'iv_96334904660663fa46bd5311', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:44:20'),
(95, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:46:55'),
(96, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:47:06'),
(97, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:48:21'),
(98, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-20 08:48:48'),
(99, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-20 08:49:43'),
(100, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-20 08:51:20'),
(101, 1, 'iv_6838ab100cf3859b726fbd59', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:58:46'),
(102, 1, 'iv_f994102f709e5d025875241c', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:59:05'),
(103, 1, 'iv_6581d7cb141bac9267e66fd1', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-20 08:59:13'),
(104, 1, 'iv_d5c0460f7a5f05086f38a4eb', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-22 11:29:35'),
(105, 1, 'iv_31a3b377f0884597f0e43769', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-22 11:34:41'),
(106, 1, 'iv_31a3b377f0884597f0e43769', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:35:22'),
(107, 1, 'iv_ec226c0c4d9c297e829fda0c', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-22 11:36:41'),
(108, 1, 'iv_ec226c0c4d9c297e829fda0c', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:36:49'),
(109, 1, 'iv_ec226c0c4d9c297e829fda0c', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:37:16'),
(110, 1, 'iv_5d9dace64073fd40fa73084c', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-22 11:37:40'),
(111, 1, 'iv_5d9dace64073fd40fa73084c', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:37:52'),
(112, 1, 'iv_5d9dace64073fd40fa73084c', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:38:10'),
(113, 1, 'iv_5d9dace64073fd40fa73084c', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:38:28'),
(114, 1, 'iv_5d9dace64073fd40fa73084c', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:38:42'),
(115, 1, 'iv_5d9dace64073fd40fa73084c', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-22 11:38:53'),
(116, 1, 'iv_5d9dace64073fd40fa73084c', 'verification_submitted', 'verified', 'Current document request ID matched to live face after liveness challenges.', '2026-09-22 11:39:20'),
(117, 1, 'iv_d8cabfa8b8c0345e5d3fc942', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-30 08:37:41'),
(118, 9, 'iv_defc2a7e0ff699101a9ba784', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-30 08:50:57'),
(119, 9, 'iv_defc2a7e0ff699101a9ba784', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-30 08:51:02'),
(120, 9, 'iv_defc2a7e0ff699101a9ba784', 'verification_submitted', 'verified', 'Registration ID, current request ID, and live face matched after liveness challenges.', '2026-09-30 08:51:29'),
(121, 9, 'iv_d16aabd0f132a434a4f9b076', 'verification_started', 'success', 'Resident started the identity verification flow.', '2026-09-30 09:04:36'),
(122, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-30 09:04:47'),
(123, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-30 09:05:20'),
(124, 9, 'iv_d16aabd0f132a434a4f9b076', 'verification_submitted', 'verified', 'Registration ID, current request ID, and live face matched after liveness challenges.', '2026-09-30 09:06:25'),
(125, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-30 09:06:45'),
(126, 9, 'iv_d16aabd0f132a434a4f9b076', 'verification_submitted', 'verified', 'Registration ID, current request ID, and live face matched after liveness challenges.', '2026-09-30 09:07:10'),
(127, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-30 09:07:35'),
(128, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-30 09:08:23'),
(129, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-30 09:08:26'),
(130, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'success', 'ID file accepted for validation.', '2026-09-30 09:08:31'),
(131, 9, 'iv_d16aabd0f132a434a4f9b076', 'id_uploaded', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', '2026-09-30 09:08:41');

-- --------------------------------------------------------

--
-- Table structure for table `identity_verification_sessions`
--

CREATE TABLE `identity_verification_sessions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `verification_session_id` varchar(128) NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'pending',
  `camera_orientation` varchar(20) NOT NULL DEFAULT 'normal',
  `id_document_path` varchar(255) DEFAULT NULL,
  `id_verification_status` varchar(30) NOT NULL DEFAULT 'pending',
  `id_verification_reason` text DEFAULT NULL,
  `liveness_status` varchar(30) NOT NULL DEFAULT 'pending',
  `face_match_status` varchar(30) NOT NULL DEFAULT 'pending',
  `overall_status` varchar(30) NOT NULL DEFAULT 'pending',
  `verification_reason` text DEFAULT NULL,
  `attempt_count` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `expires_at` datetime DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `identity_verification_sessions`
--

INSERT INTO `identity_verification_sessions` (`id`, `user_id`, `verification_session_id`, `status`, `camera_orientation`, `id_document_path`, `id_verification_status`, `id_verification_reason`, `liveness_status`, `face_match_status`, `overall_status`, `verification_reason`, `attempt_count`, `created_at`, `expires_at`, `updated_at`) VALUES
(1, 1, 'iv_49a6b910a593471da6b4fe8e', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:37:17', '2026-09-19 15:07:17', '2026-09-19 20:37:17'),
(2, 1, 'iv_a7909ab1c6d4013ee91e7afc', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:41:44', '2026-09-19 15:11:44', '2026-09-19 20:41:44'),
(3, 1, 'iv_dd8874b3206bda39a07f8a60', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:04', '2026-09-19 15:13:04', '2026-09-19 20:43:04'),
(4, 1, 'iv_d92dc9ba55878853a9d65c85', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:07', '2026-09-19 15:13:07', '2026-09-19 20:43:07'),
(5, 1, 'iv_d4619d338e9b7e45a147703b', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:16', '2026-09-19 15:13:16', '2026-09-19 20:43:16'),
(6, 1, 'iv_6ec6583bfe8a061348b394b8', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:16', '2026-09-19 15:13:16', '2026-09-19 20:43:16'),
(7, 1, 'iv_325ea16786b99466bb26c888', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:17', '2026-09-19 15:13:17', '2026-09-19 20:43:17'),
(8, 1, 'iv_0d7b406c93afe4019c3a72c0', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:17', '2026-09-19 15:13:17', '2026-09-19 20:43:17'),
(9, 1, 'iv_c8857c3a6e294e00837a1ef3', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:18', '2026-09-19 15:13:18', '2026-09-19 20:43:18'),
(10, 1, 'iv_ccdd843b707293269d71f490', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:18', '2026-09-19 15:13:18', '2026-09-19 20:43:18'),
(11, 1, 'iv_9dfe94026015899d2078bb6c', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:19', '2026-09-19 15:13:19', '2026-09-19 20:43:19'),
(12, 1, 'iv_b69bde85e816a6b6e236b1f2', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:19', '2026-09-19 15:13:19', '2026-09-19 20:43:19'),
(13, 1, 'iv_194c70f3e6499ad52acb0233', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:20', '2026-09-19 15:13:20', '2026-09-19 20:43:20'),
(14, 1, 'iv_da23f1d6913ceb4690563977', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:20', '2026-09-19 15:13:20', '2026-09-19 20:43:20'),
(15, 1, 'iv_c4639a755a0f6cfb35411231', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:43:21', '2026-09-19 15:13:21', '2026-09-19 20:43:21'),
(16, 1, 'iv_7552c97676f9c76289f13a07', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:44:09', '2026-09-19 15:14:09', '2026-09-19 20:44:09'),
(17, 1, 'iv_728b12a0eb0b43c5df34d93f', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:45:09', '2026-09-19 15:15:09', '2026-09-19 20:45:09'),
(18, 1, 'iv_dd1debc6e808437c271078d4', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:45:11', '2026-09-19 15:15:11', '2026-09-19 20:45:11'),
(19, 1, 'iv_02bf7a471340e74813a64cae', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 20:45:12', '2026-09-19 15:15:12', '2026-09-19 20:45:12'),
(20, 1, 'iv_e27987cf4230d1385b9188df', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:01:07', '2026-09-19 15:31:07', '2026-09-19 21:01:07'),
(21, 1, 'iv_2065ff21a8192a599da121ac', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:01:10', '2026-09-19 15:31:10', '2026-09-19 21:01:10'),
(22, 1, 'iv_d045dceb81da8d12213193f1', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:01:16', '2026-09-19 15:31:16', '2026-09-19 21:01:16'),
(23, 1, 'iv_355d7911ce8d28a036c9c7a4', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:01:35', '2026-09-19 15:31:35', '2026-09-19 21:01:35'),
(24, 1, 'iv_22d192f8c8e6b52cb4df1290', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:04:40', '2026-09-19 15:34:40', '2026-09-19 21:04:40'),
(25, 1, 'iv_eea27c69eda567bd7dd4af61', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:16:23', '2026-09-19 15:46:23', '2026-09-19 21:16:23'),
(26, 1, 'iv_bfb6bae1b7a564a9c9638d06', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:17:04', '2026-09-19 15:47:04', '2026-09-19 21:17:04'),
(27, 1, 'iv_c84ff26f3e9a98bb595d0ea6', 'processing', 'normal', 'uploads/verification/id_1_6aae8c69652631.50979251.jpg', 'processing', 'ID file accepted for validation.', 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:21:05', '2026-09-19 21:51:45', '2026-09-19 21:21:45'),
(28, 1, 'iv_0300050b8359c59dfa76c873', 'processing', 'mirrored', 'uploads/verification/id_1_6aae8dc210a960.95654678.jpg', 'processing', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:25:21', '2026-09-19 21:57:30', '2026-09-19 21:27:30'),
(29, 1, 'iv_476e0e70476967dade84972b', 'processing', 'normal', 'uploads/verification/id_1_6aae8f45760ba0.65200024.jpg', 'processing', 'ID file accepted for validation.', 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:29:09', '2026-09-19 22:03:57', '2026-09-19 21:33:57'),
(30, 1, 'iv_5390375b89d4d809a0d57ef0', 'processing', 'mirrored', 'uploads/verification/id_1_6aae922d3929d1.03604624.jpg', 'processing', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:36:53', '2026-09-19 22:16:21', '2026-09-19 21:46:21'),
(31, 1, 'iv_3d353e99ee9aaeaa277bcf77', 'verified', 'mirrored', 'uploads/verification/id_1_6aae92f78d15c2.69442977.jpg', 'verified', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:49:10', '2026-09-19 22:21:31', '2026-09-19 21:51:31'),
(32, 1, 'iv_19622863b22a7b5c0fc325f8', 'processing', 'mirrored', 'uploads/verification/id_1_6aae95526cebb1.80867824.jpg', 'processing', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-19 21:52:48', '2026-09-19 22:29:46', '2026-09-19 21:59:46'),
(33, 1, 'iv_2fdf8546544d935ca5310753', 'processing', 'normal', 'uploads/verification/id_1_6aae956417d2b0.95031948.jpg', 'processing', 'ID file accepted for validation.', 'pending', 'pending', 'pending', NULL, 0, '2026-09-19 21:59:57', '2026-09-19 22:30:04', '2026-09-19 22:00:04'),
(34, 1, 'iv_0ee908b41f57cd913482daaf', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 07:42:47', '2026-09-20 02:12:47', '2026-09-20 07:42:47'),
(35, 1, 'iv_044322ecb3b9c48942e5432d', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:12:05', '2026-09-20 02:42:05', '2026-09-20 08:12:05'),
(36, 1, 'iv_a58a61c2f377dcd2af90d02e', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:14:57', '2026-09-20 02:44:57', '2026-09-20 08:14:57'),
(37, 1, 'iv_c5762bb1bf7cd66c5e5e6152', 'verified', 'mirrored', 'uploads/verification/id_1_6aaf262ae9ed77.41404836.jpg', 'verified', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:17:39', '2026-09-20 08:47:59', '2026-09-20 08:17:59'),
(38, 1, 'iv_a0823beee5558a76821b1990', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:18:45', '2026-09-20 02:48:45', '2026-09-20 08:18:45'),
(39, 1, 'iv_0240b24344c10bca64f6fbef', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:18:56', '2026-09-20 02:48:56', '2026-09-20 08:18:56'),
(40, 1, 'iv_8a54ae1da4395e9efd567ad8', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:20:58', '2026-09-20 02:50:58', '2026-09-20 08:20:58'),
(41, 1, 'iv_bde934c3fce993c500e573b3', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:20:59', '2026-09-20 02:50:59', '2026-09-20 08:20:59'),
(42, 1, 'iv_ed2246c0adf7fe19a9244a71', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:20:59', '2026-09-20 02:50:59', '2026-09-20 08:20:59'),
(43, 1, 'iv_bf48919f02c60d8f10c159bd', 'verified', 'mirrored', 'uploads/verification/id_1_6aaf2747ed4eb0.14834996.jpg', 'verified', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:21:04', '2026-09-20 08:52:41', '2026-09-20 08:22:41'),
(44, 1, 'iv_4e1d17478f31c3439969bb64', 'verified', 'mirrored', 'uploads/verification/id_1_6aaf277b1790b3.15164823.jpg', 'verified', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:22:50', '2026-09-20 08:53:35', '2026-09-20 08:23:35'),
(45, 1, 'iv_578eb1ca5a3601334fb9f985', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:24:57', '2026-09-20 02:54:57', '2026-09-20 08:24:57'),
(46, 1, 'iv_9dd2217310cbba8e922c9641', 'needs_review', 'normal', 'uploads/verification/id_1_6aaf28c879ba49.48809344.jpg', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:28:36', '2026-09-20 08:58:56', '2026-09-20 08:28:56'),
(47, 1, 'iv_77d9485dab26b1de44d6901f', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:36:56', '2026-09-20 03:06:56', '2026-09-20 08:36:56'),
(48, 1, 'iv_c3791d3cce6d8c623163aac9', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:39:17', '2026-09-20 03:09:17', '2026-09-20 08:39:17'),
(49, 1, 'iv_29c6a8c1fecd1a93a97987d4', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:40:42', '2026-09-20 03:10:42', '2026-09-20 08:40:42'),
(50, 1, 'iv_90b065439d857db0eb60f8f2', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:42:50', '2026-09-20 03:12:50', '2026-09-20 08:42:50'),
(51, 1, 'iv_96334904660663fa46bd5311', 'processing', 'normal', 'uploads/verification/id_1_6aaf2c64bbbfe2.90450179.jpg', 'processing', 'ID file accepted for validation.', 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:42:51', '2026-09-20 09:14:20', '2026-09-20 08:44:20'),
(52, 1, 'iv_c5c0c8f8051cee60acd6a9cc', 'verified', 'mirrored', 'uploads/verification/id_1_6aaf2da7691c16.48970779.jpg', 'verified', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-20 08:46:55', '2026-09-20 09:21:20', '2026-09-20 08:51:20'),
(53, 1, 'iv_6838ab100cf3859b726fbd59', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:58:46', '2026-09-20 03:28:46', '2026-09-20 08:58:46'),
(54, 1, 'iv_f994102f709e5d025875241c', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:59:05', '2026-09-20 03:29:05', '2026-09-20 08:59:05'),
(55, 1, 'iv_6581d7cb141bac9267e66fd1', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-20 08:59:13', '2026-09-20 03:29:13', '2026-09-20 08:59:13'),
(56, 1, 'iv_d5c0460f7a5f05086f38a4eb', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-22 11:29:35', '2026-09-22 05:59:35', '2026-09-22 11:29:35'),
(57, 1, 'iv_31a3b377f0884597f0e43769', 'processing', 'normal', 'uploads/verification/id_1_6ab1f77a637261.13495521.jpg', 'processing', 'ID file accepted for validation.', 'pending', 'pending', 'pending', NULL, 0, '2026-09-22 11:34:41', '2026-09-22 12:05:22', '2026-09-22 11:35:22'),
(58, 1, 'iv_ec226c0c4d9c297e829fda0c', 'processing', 'normal', 'uploads/verification/id_1_6ab1f7ec3ec841.29493184.jpg', 'processing', 'ID file accepted for validation.', 'pending', 'pending', 'pending', NULL, 0, '2026-09-22 11:36:41', '2026-09-22 12:07:16', '2026-09-22 11:37:16'),
(59, 1, 'iv_5d9dace64073fd40fa73084c', 'verified', 'mirrored', 'uploads/verification/id_1_6ab1f84dbe37e5.25430629.jpg', 'verified', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Current document request ID matched to live face after liveness challenges.', 0, '2026-09-22 11:37:40', '2026-09-22 12:09:20', '2026-09-22 11:39:20'),
(60, 1, 'iv_d8cabfa8b8c0345e5d3fc942', 'pending', 'normal', NULL, 'pending', NULL, 'pending', 'pending', 'pending', NULL, 0, '2026-09-30 08:37:41', '2026-09-30 03:07:41', '2026-09-30 08:37:41'),
(61, 9, 'iv_defc2a7e0ff699101a9ba784', 'verified', 'mirrored', 'uploads/verification/id_9_6abc5cf6afc8b6.24339188.jpg', 'verified', 'ID file accepted for validation.', 'verified', 'verified', 'verified', 'Registration ID, current request ID, and live face matched after liveness challenges.', 0, '2026-09-30 08:50:57', '2026-09-30 09:21:29', '2026-09-30 08:51:29'),
(62, 9, 'iv_d16aabd0f132a434a4f9b076', 'needs_review', 'mirrored', 'uploads/verification/id_9_6abc61199e7769.15757840.jpg', 'needs_review', 'The document image is too small or too low in resolution to validate reliably.', 'verified', 'verified', 'verified', 'Registration ID, current request ID, and live face matched after liveness challenges.', 0, '2026-09-30 09:04:36', '2026-09-30 09:38:41', '2026-09-30 09:08:41');

-- --------------------------------------------------------

--
-- Table structure for table `password_resets`
--

CREATE TABLE `password_resets` (
  `id` int(11) NOT NULL,
  `email` varchar(150) NOT NULL,
  `reset_code` varchar(6) NOT NULL,
  `expires_at` datetime NOT NULL,
  `is_used` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `password_resets`
--

INSERT INTO `password_resets` (`id`, `email`, `reset_code`, `expires_at`, `is_used`, `created_at`) VALUES
(1, 'jermaintelan12@gmail.com', '406474', '2026-08-28 21:05:00', 0, '2026-08-28 12:50:00'),
(2, 'jermaintelan12@gmail.com', '198146', '2026-08-28 21:06:26', 1, '2026-08-28 12:51:26'),
(3, 'jermaintelan12@gmail.com', '913237', '2026-08-29 17:17:06', 0, '2026-08-29 09:02:06'),
(4, 'jermaintelan12@gmail.com', '376400', '2026-08-29 17:17:57', 0, '2026-08-29 09:02:57'),
(5, 'jermaintelan12@gmail.com', '787579', '2026-08-29 17:17:57', 0, '2026-08-29 09:02:57'),
(6, 'jermaintelan12@gmail.com', '165928', '2026-08-29 17:17:58', 0, '2026-08-29 09:02:58'),
(7, 'jermaintelan12@gmail.com', '111269', '2026-08-29 17:17:58', 0, '2026-08-29 09:02:58'),
(8, 'jermaintelan12@gmail.com', '812141', '2026-08-29 17:17:58', 0, '2026-08-29 09:02:58'),
(9, 'jermaintelan12@gmail.com', '158614', '2026-08-29 17:18:02', 0, '2026-08-29 09:03:02'),
(10, 'jermaintelan12@gmail.com', '561447', '2026-08-29 17:18:59', 0, '2026-08-29 09:03:59'),
(11, 'jermaintelan12@gmail.com', '735864', '2026-08-29 17:18:59', 0, '2026-08-29 09:03:59'),
(12, 'jermaintelan12@gmail.com', '404416', '2026-08-29 17:19:00', 0, '2026-08-29 09:04:00'),
(13, 'jermaintelan12@gmail.com', '969306', '2026-08-29 17:19:00', 0, '2026-08-29 09:04:00'),
(14, 'jermaintelan12@gmail.com', '873744', '2026-08-29 17:19:00', 0, '2026-08-29 09:04:00'),
(15, 'jermaintelan12@gmail.com', '344544', '2026-08-29 17:19:00', 0, '2026-08-29 09:04:00'),
(16, 'jermaintelan12@gmail.com', '730900', '2026-08-29 17:19:00', 0, '2026-08-29 09:04:00'),
(17, 'jermaintelan12@gmail.com', '357529', '2026-08-29 17:19:01', 0, '2026-08-29 09:04:01'),
(18, 'jermaintelan12@gmail.com', '291911', '2026-08-29 17:19:01', 0, '2026-08-29 09:04:01'),
(19, 'jermaintelan12@gmail.com', '285352', '2026-08-29 17:19:01', 0, '2026-08-29 09:04:01'),
(20, 'jermaintelan12@gmail.com', '401708', '2026-08-29 17:19:01', 0, '2026-08-29 09:04:01'),
(21, 'jermaintelan12@gmail.com', '976872', '2026-08-29 17:19:02', 0, '2026-08-29 09:04:02'),
(22, 'jermaintelan12@gmail.com', '497271', '2026-08-29 17:19:02', 0, '2026-08-29 09:04:02'),
(23, 'jermaintelan12@gmail.com', '605652', '2026-08-29 17:19:02', 0, '2026-08-29 09:04:02'),
(24, 'jermaintelan12@gmail.com', '752298', '2026-08-29 17:19:03', 0, '2026-08-29 09:04:03'),
(25, 'jermaintelan12@gmail.com', '229385', '2026-08-29 17:19:03', 0, '2026-08-29 09:04:03'),
(26, 'jermaintelan12@gmail.com', '230961', '2026-08-29 17:19:04', 0, '2026-08-29 09:04:04'),
(27, 'jermaintelan12@gmail.com', '479510', '2026-08-29 17:19:04', 0, '2026-08-29 09:04:04'),
(28, 'jermaintelan12@gmail.com', '612796', '2026-08-29 17:19:05', 0, '2026-08-29 09:04:05'),
(29, 'jermaintelan12@gmail.com', '715545', '2026-08-29 17:19:05', 0, '2026-08-29 09:04:05'),
(30, 'jermaintelan12@gmail.com', '480373', '2026-08-29 17:19:05', 0, '2026-08-29 09:04:05'),
(31, 'jermaintelan12@gmail.com', '726623', '2026-08-29 17:19:06', 0, '2026-08-29 09:04:06'),
(32, 'jermaintelan12@gmail.com', '364077', '2026-08-29 17:19:06', 0, '2026-08-29 09:04:06'),
(33, 'jermaintelan12@gmail.com', '814224', '2026-08-29 17:25:28', 0, '2026-08-29 09:10:28'),
(34, 'jermaintelan12@gmail.com', '323620', '2026-08-29 17:25:28', 0, '2026-08-29 09:10:28'),
(35, 'jermaintelan12@gmail.com', '377398', '2026-08-29 17:25:28', 0, '2026-08-29 09:10:28'),
(36, 'jermaintelan12@gmail.com', '591937', '2026-08-29 17:25:29', 0, '2026-08-29 09:10:29'),
(37, 'jermaintelan12@gmail.com', '775842', '2026-08-29 17:25:29', 0, '2026-08-29 09:10:29'),
(38, 'jermaintelan12@gmail.com', '894201', '2026-08-29 17:25:29', 0, '2026-08-29 09:10:29'),
(39, 'jermaintelan12@gmail.com', '542200', '2026-08-29 17:25:29', 0, '2026-08-29 09:10:29'),
(40, 'jermaintelan12@gmail.com', '227820', '2026-08-29 17:30:39', 0, '2026-08-29 09:15:39'),
(41, 'jermaintelan12@gmail.com', '147439', '2026-08-29 18:20:10', 0, '2026-08-29 10:05:10'),
(42, 'jermaintelan12@gmail.com', '848984', '2026-08-29 18:50:49', 0, '2026-08-29 10:35:49'),
(43, 'jermaintelan12@gmail.com', '304246', '2026-08-29 18:50:49', 0, '2026-08-29 10:35:49'),
(44, 'jermaintelan12@gmail.com', '592319', '2026-08-29 18:50:49', 0, '2026-08-29 10:35:49'),
(45, 'jermaintelan12@gmail.com', '651612', '2026-08-29 18:50:49', 0, '2026-08-29 10:35:49'),
(46, 'jermaintelan12@gmail.com', '723163', '2026-08-29 18:50:49', 0, '2026-08-29 10:35:49'),
(47, 'jermaintelan12@gmail.com', '999683', '2026-08-29 18:50:49', 0, '2026-08-29 10:35:49'),
(48, 'jermaintelan12@gmail.com', '430920', '2026-08-29 18:50:49', 0, '2026-08-29 10:35:49'),
(49, 'jermaintelan12@gmail.com', '135677', '2026-08-29 18:50:50', 0, '2026-08-29 10:35:50'),
(50, 'jermaintelan12@gmail.com', '184289', '2026-08-29 18:50:50', 0, '2026-08-29 10:35:50');

-- --------------------------------------------------------

--
-- Table structure for table `staff_users`
--

CREATE TABLE `staff_users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `role` enum('admin','staff') DEFAULT 'staff',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `staff_users`
--

INSERT INTO `staff_users` (`id`, `username`, `email`, `password`, `full_name`, `role`, `created_at`) VALUES
(1, 'admin', 'staff@barangay.gov.ph', '$2y$10$RXRbRgKRSqArVn4pFjmX8uHvrYfbt5fr0aqHdIFjniqYCaqOX8NZa', 'Barangay Staff Admin', 'admin', '2026-08-27 13:25:24');

-- --------------------------------------------------------

--
-- Table structure for table `uploaded_files`
--

CREATE TABLE `uploaded_files` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `file_type` varchar(50) NOT NULL,
  `stored_path` varchar(255) NOT NULL,
  `original_name` varchar(255) DEFAULT NULL,
  `mime_type` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `uploaded_files`
--

INSERT INTO `uploaded_files` (`id`, `user_id`, `file_type`, `stored_path`, `original_name`, `mime_type`, `created_at`, `updated_at`) VALUES
(1, 6, 'valid_id_front', 'uploads/requirements/1788055576_front_announce.png', 'announce.png', '', '2026-08-30 02:06:17', '2026-08-30 02:06:17'),
(2, 6, 'valid_id_back', 'uploads/requirements/1788055576_back_announce.png', 'announce.png', '', '2026-08-30 02:06:17', '2026-08-30 02:06:17'),
(3, 7, 'valid_id_front', 'uploads/requirements/1788056441_front_announce.png', 'announce.png', '', '2026-08-30 02:20:41', '2026-08-30 02:20:41'),
(4, 7, 'valid_id_back', 'uploads/requirements/1788056441_back_announce.png', 'announce.png', '', '2026-08-30 02:20:41', '2026-08-30 02:20:41'),
(5, 7, 'profile_pic', 'uploads/profile_pics/avatar_7_1788056634.jpg', 'images.jpg', '', '2026-08-30 02:23:54', '2026-08-30 02:23:54'),
(6, 7, 'requirement', 'uploads/requirements/req_7_1788057283.jpg', 'images.jpg', '', '2026-08-30 02:34:43', '2026-08-30 02:34:43'),
(7, 1, 'profile_pic', 'uploads/profile_pics/avatar_1_1788661773.jpg', 'formal pic.jpg', '', '2026-09-06 02:29:33', '2026-09-06 02:29:33'),
(8, 8, 'valid_id_front', 'uploads/requirements/1788663625_front_2e3f0c45-395b-41ae-adb0-a6c33a6941b4.jpg', '2e3f0c45-395b-41ae-adb0-a6c33a6941b4.jpg', '', '2026-09-06 03:00:25', '2026-09-06 03:00:25'),
(9, 8, 'valid_id_back', 'uploads/requirements/1788663625_back_2e3f0c45-395b-41ae-adb0-a6c33a6941b4.jpg', '2e3f0c45-395b-41ae-adb0-a6c33a6941b4.jpg', '', '2026-09-06 03:00:25', '2026-09-06 03:00:25'),
(10, 1, 'requirement', 'uploads/requirements/req_1_1790048379.jpg', 'supporting-id-capture.jpg', '', '2026-09-08 13:10:10', '2026-09-22 03:39:39'),
(18, 9, 'valid_id_front', 'uploads/requirements/1790729443_front_ID.jpg', 'ID.jpg', 'image/jpeg', '2026-09-30 00:50:43', '2026-09-30 00:50:43'),
(19, 9, 'valid_id_back', 'uploads/requirements/1790729443_back_ID.jpg', 'ID.jpg', 'image/jpeg', '2026-09-30 00:50:43', '2026-09-30 00:50:43'),
(20, 9, 'requirement', 'uploads/requirements/req_9_1790729706.jpg', 'ID.jpg', '', '2026-09-30 00:55:06', '2026-09-30 00:55:06');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `middle_name` varchar(100) DEFAULT NULL,
  `suffix` varchar(20) DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  `birthplace` varchar(255) DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `civil_status` varchar(50) DEFAULT NULL,
  `nationality` varchar(100) DEFAULT NULL,
  `religion` varchar(100) DEFAULT NULL,
  `street_address` varchar(255) DEFAULT NULL,
  `barangay` varchar(100) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `province` varchar(100) DEFAULT NULL,
  `zip_code` varchar(10) DEFAULT NULL,
  `home_phone` varchar(20) DEFAULT NULL,
  `id_type` varchar(50) DEFAULT NULL,
  `id_number` varchar(50) DEFAULT NULL,
  `occupation` varchar(100) DEFAULT NULL,
  `employment_status` varchar(20) DEFAULT NULL,
  `sector` varchar(20) DEFAULT NULL,
  `puroks` varchar(100) DEFAULT NULL,
  `email` varchar(100) NOT NULL,
  `profile_pic` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `mobile_phone` varchar(20) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `valid_id_front` varchar(255) DEFAULT NULL,
  `valid_id_back` varchar(255) DEFAULT NULL,
  `identity_verification_status` varchar(30) DEFAULT 'pending',
  `identity_verified_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `first_name`, `last_name`, `middle_name`, `suffix`, `birthdate`, `birthplace`, `gender`, `civil_status`, `nationality`, `religion`, `street_address`, `barangay`, `city`, `province`, `zip_code`, `home_phone`, `id_type`, `id_number`, `occupation`, `employment_status`, `sector`, `puroks`, `email`, `profile_pic`, `password`, `mobile_phone`, `status`, `created_at`, `updated_at`, `valid_id_front`, `valid_id_back`, `identity_verification_status`, `identity_verified_at`) VALUES
(1, 'Jermain', 'Telan', 'Macatuggal', '', '2005-09-10', '', 'male', 'single', 'Filipino', '', 'blk 31 lot 43 phase 6G', 'Barangay San Rafael I', 'San Jose del Monte, Philippines,', 'Bulacan', '3024', '', 'national', '001', 'Student', NULL, '1', '1', 'jermaintelan12@gmail.com', 'uploads/profile_pics/avatar_1_1788661773.jpg', '$2y$10$HOJ2OL7PY/RINgy2rfZGC.IJkv4SExzYEHhFXAU909C7wO6EMGlqW', '09199783139', 'active', '2026-08-25 12:56:09', '2026-09-22 03:39:20', NULL, NULL, 'verified', '2026-09-22 11:39:20'),
(3, 'Aj', 'Sardenia', '', '', '2006-12-31', 'Caloocan City', 'male', 'single', 'Filipino', 'Catholic', 'taga dyan lang', 'Barangay San Rafael I', 'San Jose del Monte, Philippines,', 'Bulacan', '3024', '09199783139', 'national', '123213', 'Student', NULL, '1', '1', 'ajzysardenia@gmail.com', NULL, '$2y$10$SXw5BFtFupwGtnRBmXtzXuLPQP.tl1Tu9FCP0n/HOfHFD6e3mqXSe', '09518118629', 'active', '2026-08-29 07:31:36', '2026-08-29 07:31:36', NULL, NULL, 'pending', NULL),
(4, 'Genniamae', 'Florida', 'Alanano', '', '2005-11-06', '', 'female', 'single', 'Filipino', 'Catholic', '381 Benguet Street', 'Barangay San Rafael I', 'San Jose del Monte, Philippines,', 'Bulacan', '3024', '09626404901', 'national', '12312321321', 'Student', NULL, '1', '1', 'genniamaeflorida06@gmail.com', NULL, '$2y$10$A/rI3B8Opzsd/rwJjSnIfe88oAt8vz/M0S07vzxWTG28RrIWk1a7G', '09626404901', 'active', '2026-08-29 07:42:35', '2026-08-29 07:42:35', NULL, NULL, 'pending', NULL),
(5, 'joevanie', 'telan', 'macatuggal', '', '1997-06-23', 'redondo iguig cagayan valley', 'male', 'single', 'Filipino', 'Catholic', 'blk 31 lot 43 phase 6G', 'Barangay San Rafael I', 'San Jose del Monte, Philippines,', 'Bulacan', '3024', '09199783139', 'national', '123213', 'Student', NULL, '1', '1', 'joevanietelan1@gmail.com', NULL, '$2y$10$IJItgY9NAy.FqYM2P8B0iORKmTxiWKOrRdDrW8cvIgkrryWiP/M2O', '09626684270', 'active', '2026-08-29 11:11:50', '2026-08-29 11:11:50', NULL, NULL, 'pending', NULL),
(7, 'Rafela', 'Telan', 'Macatuggal', '', '1974-10-24', '', 'female', 'widowed', 'Filipino', '', 'blk 31 lot 43 phase 6G', 'Barangay San Rafael I', 'San Jose del Monte, Philippines,', 'Bulacan', '3024', '', 'national', '123213', 'Student', NULL, NULL, NULL, 'rafelatelan@gmail.com', 'uploads/profile_pics/avatar_7_1788056634.jpg', '$2y$10$6rGF7HFfxreyhasiTzNjsuH/rTRcReXlefARylRoxef8V49O0PjQK', '09996030851', 'active', '2026-08-30 02:20:41', '2026-08-30 02:23:54', 'uploads/requirements/1788056441_front_announce.png', 'uploads/requirements/1788056441_back_announce.png', 'pending', NULL),
(9, 'Xensua', 'Asahi', '', '', '2005-10-09', 'caloocan', 'male', 'single', 'Filipino', 'catholic', 'blk 31 lot 43 phase 6G', 'Barangay San Rafael I', 'San Jose del Monte, Philippines,', 'Bulacan', '3024', '09199783139', 'national', '1312313213132132', '', 'student', NULL, NULL, 'xensuaqt@gmail.com', NULL, '$2y$10$fTC7oc7BaYyECDNkxXoUluCBSw9bmm8IfeqlGGRPevhoWjD34plvq', '09199783139', 'active', '2026-09-30 00:50:43', '2026-09-30 01:07:10', 'uploads/requirements/1790729443_front_ID.jpg', 'uploads/requirements/1790729443_back_ID.jpg', 'verified', '2026-09-30 09:07:10');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `admin_verifications`
--
ALTER TABLE `admin_verifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_email` (`email`);

--
-- Indexes for table `announcements`
--
ALTER TABLE `announcements`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `blotters_complaints`
--
ALTER TABLE `blotters_complaints`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `case_no` (`case_no`),
  ADD KEY `idx_case_no` (`case_no`),
  ADD KEY `idx_complainant` (`user_id`);

--
-- Indexes for table `document_requests`
--
ALTER TABLE `document_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reference_no` (`reference_no`),
  ADD UNIQUE KEY `qr_token` (`qr_token`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_ref_no` (`reference_no`);

--
-- Indexes for table `document_types`
--
ALTER TABLE `document_types`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `email_verifications`
--
ALTER TABLE `email_verifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `email_code` (`email`,`verification_code`);

--
-- Indexes for table `identity_verifications`
--
ALTER TABLE `identity_verifications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_verification_session` (`verification_session_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_overall_status` (`overall_status`);

--
-- Indexes for table `identity_verification_events`
--
ALTER TABLE `identity_verification_events`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_session_id` (`verification_session_id`),
  ADD KEY `idx_action` (`action`);

--
-- Indexes for table `identity_verification_sessions`
--
ALTER TABLE `identity_verification_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_session_id` (`verification_session_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_expires_at` (`expires_at`);

--
-- Indexes for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_email` (`email`);

--
-- Indexes for table `staff_users`
--
ALTER TABLE `staff_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `uploaded_files`
--
ALTER TABLE `uploaded_files`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_user_file_type` (`user_id`,`file_type`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_file_type` (`file_type`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `email_unique` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_users`
--
ALTER TABLE `admin_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `admin_verifications`
--
ALTER TABLE `admin_verifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=137;

--
-- AUTO_INCREMENT for table `announcements`
--
ALTER TABLE `announcements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `blotters_complaints`
--
ALTER TABLE `blotters_complaints`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `document_requests`
--
ALTER TABLE `document_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `document_types`
--
ALTER TABLE `document_types`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `email_verifications`
--
ALTER TABLE `email_verifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `identity_verifications`
--
ALTER TABLE `identity_verifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `identity_verification_events`
--
ALTER TABLE `identity_verification_events`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=132;

--
-- AUTO_INCREMENT for table `identity_verification_sessions`
--
ALTER TABLE `identity_verification_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

--
-- AUTO_INCREMENT for table `password_resets`
--
ALTER TABLE `password_resets`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT for table `staff_users`
--
ALTER TABLE `staff_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `uploaded_files`
--
ALTER TABLE `uploaded_files`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
