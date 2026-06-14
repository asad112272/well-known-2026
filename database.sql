-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: May 01, 2026 at 12:00 AM
-- Server version: 5.7.44
-- PHP Version: 8.1.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

--
-- Database: `pdf_tools_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `banned_ips`
--

CREATE TABLE `banned_ips` (
  `id` int(11) NOT NULL,
  `ip_address` varchar(45) NOT NULL,
  `reason` text,
  `banned_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Table structure for table `blog_posts`
--

CREATE TABLE `blog_posts` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `content` longtext NOT NULL,
  `excerpt` text,
  `featured_image` varchar(255) DEFAULT NULL,
  `meta_title` varchar(255) DEFAULT NULL,
  `meta_description` text,
  `status` enum('draft','published') DEFAULT 'draft',
  `views` int(11) DEFAULT '0',
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `featured_image_alt` varchar(255) DEFAULT NULL,
  `og_image` varchar(255) DEFAULT NULL,
  `author` varchar(100) DEFAULT NULL,
  `read_time` int(11) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `blog_posts`
--

INSERT INTO `blog_posts` (`id`, `title`, `slug`, `content`, `excerpt`, `status`, `created_by`) VALUES
(1, 'How to Compress PDF Files Without Losing Quality', 'how-to-compress-pdf', '<h2>Introduction</h2><p>PDF compression is essential for sharing documents online. In this guide, we''ll show you how to reduce PDF file size while maintaining quality.</p><h3>Why Compress PDF Files?</h3><p>Large PDF files are difficult to share via email or upload to websites. Compressing them makes sharing easier and faster.</p><h3>Best Practices</h3><ul><li>Remove unnecessary images</li><li>Optimize image quality</li><li>Remove metadata</li><li>Use our PDF compressor tool</li></ul>', 'Learn the best techniques to reduce PDF file size while maintaining quality', 'published', 1),
(2, 'Top 10 PDF Tools You Need in 2024', 'top-pdf-tools-2024', '<h2>The Ultimate Guide</h2><p>Discover the most powerful PDF tools available today to boost your productivity.</p><h3>Essential PDF Tools:</h3><ol><li>PDF to Word Converter</li><li>PDF Merger</li><li>PDF Splitter</li><li>PDF Compressor</li><li>PDF Editor</li><li>PDF to Excel</li><li>PDF to PowerPoint</li><li>PDF Password Protector</li><li>PDF Watermark Tool</li><li>PDF OCR Tool</li></ol>', 'A comprehensive guide to the best PDF tools for productivity and business', 'published', 1);

-- --------------------------------------------------------

--
-- Table structure for table `faqs`
--

CREATE TABLE `faqs` (
  `id` int(11) NOT NULL,
  `question` varchar(255) NOT NULL,
  `answer` text NOT NULL,
  `order` int(11) DEFAULT '0',
  `status` enum('active','inactive') DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `faqs`
--

INSERT INTO `faqs` (`id`, `question`, `answer`, `order`, `status`) VALUES
(1, 'How do I convert PDF to JPG?', 'Simply upload your PDF file, select the pages you want to convert, and click convert. Your images will be ready for download in seconds.', 1, 'active'),
(2, 'Is my data secure?', 'Yes! We automatically delete all files from our servers after 1 hour. All uploads are encrypted using SSL technology.', 2, 'active'),
(3, 'What are the usage limits?', 'Free users can process 5 files per day. Starter plan gives you 50 files per day, and Pro plan offers unlimited usage.', 3, 'active'),
(4, 'Can I cancel my subscription?', 'Yes, you can cancel anytime from your dashboard. No questions asked.', 4, 'active'),
(5, 'What payment methods do you accept?', 'We accept PayPal, Credit Cards, and bank transfers.', 5, 'active'),
(6, 'Do you offer refunds?', 'Yes, we offer a 30-day money-back guarantee for all paid plans.', 6, 'active');

-- --------------------------------------------------------

--
-- Table structure for table `menus`
--

CREATE TABLE `menus` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `location` varchar(50) DEFAULT 'header',
  `url` varchar(255) DEFAULT NULL,
  `icon` varchar(50) DEFAULT NULL,
  `order` int(11) DEFAULT '0',
  `status` tinyint(1) DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `menus`
--

INSERT INTO `menus` (`id`, `name`, `location`, `url`, `icon`, `order`, `status`) VALUES
(1, 'Home', 'header', '/', 'fas fa-home', 1, 1),
(2, 'Tools', 'header', '/#tools', 'fas fa-tools', 2, 1),
(3, 'Pricing', 'header', '/pricing.php', 'fas fa-tag', 3, 1),
(4, 'Blog', 'header', '/blog.php', 'fas fa-blog', 4, 1),
(5, 'Contact', 'header', '/contact', 'fas fa-envelope', 5, 1),
(6, 'Privacy Policy', 'footer', '/privacy', '', 1, 1),
(7, 'Terms of Service', 'footer', '/terms', '', 2, 1),
(8, 'DMCA', 'footer', '/dmca', '', 3, 1);

-- --------------------------------------------------------

--
-- Table structure for table `newsletter`
--

CREATE TABLE `newsletter` (
  `id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `subscribed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Table structure for table `pages`
--

CREATE TABLE `pages` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `content` longtext NOT NULL,
  `meta_title` varchar(255) DEFAULT NULL,
  `meta_description` text,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `pages`
--

INSERT INTO `pages` (`id`, `title`, `slug`, `content`, `status`) VALUES
(1, 'About Us', 'about', '<h1>About PDF Tools Suite</h1><p>We are dedicated to providing the best PDF tools online. Our mission is to make document management simple, fast, and accessible to everyone.</p><h2>Our Story</h2><p>Founded in 2024, PDF Tools Suite has grown to serve thousands of users worldwide.</p><h2>Our Values</h2><ul><li>Security First</li><li>User Privacy</li><li>Continuous Improvement</li><li>Excellent Support</li></ul>', 'active'),
(2, 'Privacy Policy', 'privacy', '<h1>Privacy Policy</h1><p>Last updated: January 1, 2024</p><h2>Information We Collect</h2><p>We collect information you provide directly to us, such as when you create an account or use our tools.</p><h2>How We Use Your Information</h2><p>We use the information to provide, maintain, and improve our services.</p><h2>Data Security</h2><p>We implement appropriate technical measures to protect your personal information.</p>', 'active'),
(3, 'Terms of Service', 'terms', '<h1>Terms of Service</h1><p>Please read these terms carefully before using our service.</p><h2>Acceptance of Terms</h2><p>By accessing or using PDF Tools Suite, you agree to be bound by these Terms.</p><h2>User Accounts</h2><p>You are responsible for maintaining the security of your account.</p><h2>Payment Terms</h2><p>Paid plans are billed in advance and are non-refundable.</p>', 'active'),
(4, 'Contact Us', 'contact', '<h1>Contact Us</h1><p>We''d love to hear from you! Send us a message and we''ll respond as soon as possible.</p><h2>Email Support</h2><p>support@pdftools.com</p><h2>Business Inquiries</h2><p>business@pdftools.com</p><h2>Office Hours</h2><p>Monday - Friday: 9 AM - 6 PM EST</p>', 'active'),
(5, 'DMCA', 'dmca', '<h1>DMCA Notice</h1><p>Digital Millennium Copyright Act Compliance</p><h2>Reporting Copyright Infringement</h2><p>If you believe that your copyrighted work has been copied in a way that constitutes copyright infringement, please contact us.</p>', 'active');

-- --------------------------------------------------------

--
-- Table structure for table `payment_requests`
--

CREATE TABLE `payment_requests` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `requested_plan_id` int(11) NOT NULL,
  `payment_method` varchar(50) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `transaction_id` varchar(255) DEFAULT NULL,
  `sender_name` varchar(255) DEFAULT NULL,
  `sender_phone` varchar(50) DEFAULT NULL,
  `payment_proof` varchar(255) DEFAULT NULL,
  `status` enum('pending','verified','cancelled') DEFAULT 'pending',
  `admin_notes` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Table structure for table `plans`
--

CREATE TABLE `plans` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `slug` varchar(50) NOT NULL,
  `price` decimal(10,2) DEFAULT '0.00',
  `daily_limit` int(11) DEFAULT NULL,
  `description` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `plans`
--

INSERT INTO `plans` (`id`, `name`, `slug`, `price`, `daily_limit`, `description`) VALUES
(1, 'Free', 'free', 0.00, 5, 'Perfect for occasional use with basic features'),
(2, 'Starter', 'starter', 3.00, 50, 'For professionals who need more daily usage'),
(3, 'Pro', 'pro', 9.00, NULL, 'For businesses with unlimited access and priority support');

-- --------------------------------------------------------

--
-- Table structure for table `settings`
--

CREATE TABLE `settings` (
  `id` int(11) NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text,
  `setting_type` enum('text','image','html','code') DEFAULT 'text'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `settings`
--

INSERT INTO `settings` (`id`, `setting_key`, `setting_value`, `setting_type`) VALUES
(1, 'site_title', 'PDF Tools Suite', 'text'),
(2, 'site_logo', '', 'image'),
(3, 'site_favicon', '', 'image'),
(4, 'hero_title', 'Transform Your PDF Documents with Ease', 'text'),
(5, 'hero_subtitle', 'Powerful, fast, and secure PDF tools for all your document needs', 'text'),
(6, 'hero_cta_text', 'Get Started Free', 'text'),
(7, 'footer_text', '© 2025 PDF Tools Suite. All rights reserved.', 'html'),
(8, 'header_ads_code', '', 'text'),
(9, 'below_hero_ads', '', 'text'),
(10, 'below_tool_ads', '', 'text'),
(11, 'above_footer_ads', '', 'text'),
(12, 'sidebar_ads_code', '', 'text'),
(13, 'site_description', 'Free online PDF tools to convert, compress, merge, split and edit PDF files.', 'text');

-- --------------------------------------------------------

--
-- Table structure for table `subscriptions`
--

CREATE TABLE `subscriptions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `plan_id` int(11) NOT NULL,
  `status` enum('active','expired','cancelled') DEFAULT 'active',
  `start_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `end_date` datetime DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `transaction_id` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Table structure for table `tools`
--

CREATE TABLE `tools` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `icon` varchar(255) DEFAULT 'fas fa-file-pdf',
  `description` text,
  `access_level` enum('free','starter','pro') DEFAULT 'free',
  `status` enum('active','hidden') DEFAULT 'active',
  `file_path` varchar(255) NOT NULL,
  `usage_count` int(11) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `icon_color` varchar(20) DEFAULT '#667eea',
  `tool_order` int(11) DEFAULT '0',
  `is_featured` tinyint(1) DEFAULT '0',
  `button_text` varchar(100) DEFAULT 'Use Tool'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `tools`
--

INSERT INTO `tools` (`id`, `name`, `slug`, `icon`, `description`, `access_level`, `status`, `file_path`, `icon_color`, `tool_order`, `is_featured`, `button_text`) VALUES
(1, 'CSV to PDF', 'csv-to-pdf', 'fas fa-file-csv', 'Convert CSV spreadsheets to PDF files', 'free', 'active', 'csv-to-pdf.php', '#10b981', 1, 1, 'Convert to PDF'),
(2, 'EPUB to PDF', 'epub-to-pdf', 'fas fa-book', 'Convert EPUB ebooks to PDF format', 'free', 'active', 'epub-to-pdf.php', '#8b5cf6', 2, 1, 'Convert to PDF'),
(3, 'Excel to PDF', 'excel-to-pdf', 'fas fa-file-excel', 'Convert Excel spreadsheets to PDF', 'free', 'active', 'excel-to-pdf.php', '#1f7b4d', 3, 1, 'Convert to PDF'),
(4, 'Excel to PDF (Advanced)', 'excel-advanced-to-pdf', 'fas fa-file-excel', 'Advanced Excel to PDF converter', 'starter', 'active', 'excel-advanced-to-pdf.php', '#1f7b4d', 4, 1, 'Convert to PDF'),
(5, 'HTML to PDF', 'html-to-pdf', 'fas fa-code', 'Convert HTML code to PDF document', 'free', 'active', 'html-to-pdf.php', '#e34c26', 5, 1, 'Convert to PDF'),
(6, 'Image to PDF', 'image-to-pdf', 'fas fa-images', 'Convert any image format to PDF', 'free', 'active', 'image-to-pdf.php', '#667eea', 6, 1, 'Convert to PDF'),
(7, 'JPG to PDF', 'jpg-to-pdf', 'fas fa-file-image', 'Convert JPG images to PDF files', 'free', 'active', 'jpg-to-pdf.php', '#3b82f6', 7, 1, 'Convert to PDF'),
(8, 'ODS to PDF', 'ods-to-pdf', 'fas fa-file-excel', 'Convert OpenDocument spreadsheets to PDF', 'free', 'active', 'ods-to-pdf.php', '#1f7b4d', 8, 0, 'Convert to PDF'),
(9, 'PNG to PDF', 'png-to-pdf', 'fas fa-file-image', 'Convert PNG images to PDF files', 'free', 'active', 'png-to-pdf.php', '#10b981', 9, 1, 'Convert to PDF'),
(10, 'PPTX to PDF', 'pptx-to-pdf', 'fas fa-file-powerpoint', 'Convert PowerPoint to PDF', 'free', 'active', 'pptx-to-pdf.php', '#d35230', 10, 1, 'Convert to PDF'),
(11, 'RTF to PDF', 'rtf-to-pdf', 'fas fa-file-alt', 'Convert RTF documents to PDF', 'free', 'active', 'rtf-to-pdf.php', '#6c757d', 11, 0, 'Convert to PDF'),
(12, 'TXT to PDF', 'txt-to-pdf', 'fas fa-file-alt', 'Convert text files to PDF', 'free', 'active', 'txt-to-pdf.php', '#6c757d', 12, 0, 'Convert to PDF'),
(13, 'Word to PDF', 'word-to-pdf', 'fas fa-file-word', 'Convert Word documents to PDF', 'free', 'active', 'word-to-pdf.php', '#2b5797', 13, 1, 'Convert to PDF'),
(14, 'Word to PDF (Advanced)', 'word-advanced-to-pdf', 'fas fa-file-word', 'Advanced Word to PDF converter', 'starter', 'active', 'word-advanced-to-pdf.php', '#2b5797', 14, 1, 'Convert to PDF'),
(15, 'CBR to PDF', 'cbr-to-pdf', 'fas fa-book', 'Convert comic book archives to PDF', 'free', 'active', 'cbr-to-pdf.php', '#8b5cf6', 15, 0, 'Convert to PDF'),
(16, 'CBZ to PDF', 'cbz-to-pdf', 'fas fa-book', 'Convert CBZ comics to PDF', 'free', 'active', 'cbz-to-pdf.php', '#8b5cf6', 16, 0, 'Convert to PDF'),
(17, 'ZIP to PDF', 'zip-to-pdf', 'fas fa-file-archive', 'Extract ZIP and convert to PDF', 'free', 'active', 'zip-to-pdf.php', '#f59e0b', 17, 0, 'Convert to PDF'),
(18, 'FB2 to PDF', 'fb2-to-pdf', 'fas fa-book', 'Convert FB2 ebooks to PDF', 'free', 'active', 'fb2-to-pdf.php', '#8b5cf6', 18, 0, 'Convert to PDF'),
(19, 'WPD to PDF', 'wpd-to-pdf', 'fas fa-file-word', 'Convert WordPerfect to PDF', 'free', 'active', 'wpd-to-pdf.php', '#2b5797', 19, 0, 'Convert to PDF'),
(20, 'WPS to PDF', 'wps-to-pdf', 'fas fa-file-word', 'Convert WPS documents to PDF', 'free', 'active', 'wps-to-pdf.php', '#2b5797', 20, 0, 'Convert to PDF'),
(21, 'Base64 to PDF', 'base64-to-pdf', 'fas fa-code', 'Convert Base64 encoded data to PDF', 'free', 'active', 'base64-to-pdf.php', '#667eea', 21, 0, 'Convert to PDF'),
(22, 'PDF to CSV', 'pdf-to-csv', 'fas fa-file-csv', 'Extract tables from PDF to CSV', 'free', 'active', 'pdf-to-csv.php', '#10b981', 30, 1, 'Convert to CSV'),
(23, 'PDF to EPUB', 'pdf-to-epub', 'fas fa-book', 'Convert PDF to EPUB ebook', 'starter', 'active', 'pdf-to-epub.php', '#8b5cf6', 31, 0, 'Convert to EPUB'),
(24, 'PDF to Excel', 'pdf-to-excel', 'fas fa-file-excel', 'Extract tables from PDF to Excel', 'starter', 'active', 'pdf-to-excel.php', '#1f7b4d', 32, 1, 'Convert to Excel'),
(25, 'PDF to HTML', 'pdf-to-html', 'fas fa-code', 'Convert PDF to HTML web page', 'free', 'active', 'pdf-to-html.php', '#e34c26', 33, 0, 'Convert to HTML'),
(26, 'PDF to Image', 'pdf-to-image', 'fas fa-images', 'Convert PDF pages to images', 'free', 'active', 'pdf-to-image.php', '#667eea', 34, 1, 'Convert to Image'),
(27, 'PDF to JPG', 'pdf-to-jpg', 'fas fa-file-image', 'Convert PDF to JPG images', 'free', 'active', 'pdf-to-jpg.php', '#3b82f6', 35, 1, 'Convert to JPG'),
(28, 'PDF to ODS', 'pdf-to-ods', 'fas fa-file-excel', 'Convert PDF to OpenDocument spreadsheet', 'starter', 'active', 'pdf-to-ods.php', '#1f7b4d', 36, 0, 'Convert to ODS'),
(29, 'PDF to PNG', 'pdf-to-png', 'fas fa-file-image', 'Convert PDF to PNG images', 'free', 'active', 'pdf-to-png.php', '#10b981', 37, 1, 'Convert to PNG'),
(30, 'PDF to PPTX', 'pdf-to-pptx', 'fas fa-file-powerpoint', 'Convert PDF to PowerPoint', 'starter', 'active', 'pdf-to-pptx.php', '#d35230', 38, 1, 'Convert to PPTX'),
(31, 'PDF to RTF', 'pdf-to-rtf', 'fas fa-file-alt', 'Convert PDF to Rich Text Format', 'free', 'active', 'pdf-to-rtf.php', '#6c757d', 39, 0, 'Convert to RTF'),
(32, 'PDF to TXT', 'pdf-to-txt', 'fas fa-file-alt', 'Extract text from PDF', 'free', 'active', 'pdf-to-txt.php', '#6c757d', 40, 0, 'Extract Text'),
(33, 'PDF to Word', 'pdf-to-word', 'fas fa-file-word', 'Convert PDF to Word document', 'free', 'active', 'pdf-to-word.php', '#2b5797', 41, 1, 'Convert to Word'),
(34, 'PDF to CBR', 'pdf-to-cbr', 'fas fa-book', 'Convert PDF to comic book archive', 'starter', 'active', 'pdf-to-cbr.php', '#8b5cf6', 42, 0, 'Convert to CBR'),
(35, 'PDF to CBZ', 'pdf-to-cbz', 'fas fa-book', 'Convert PDF to CBZ comics', 'starter', 'active', 'pdf-to-cbz.php', '#8b5cf6', 43, 0, 'Convert to CBZ'),
(36, 'PDF to ZIP', 'pdf-to-zip', 'fas fa-file-archive', 'Compress PDF to ZIP archive', 'free', 'active', 'pdf-to-zip.php', '#f59e0b', 44, 0, 'Convert to ZIP'),
(37, 'PDF to FB2', 'pdf-to-fb2', 'fas fa-book', 'Convert PDF to FB2 ebook', 'starter', 'active', 'pdf-to-fb2.php', '#8b5cf6', 45, 0, 'Convert to FB2'),
(38, 'PDF to WPD', 'pdf-to-wpd', 'fas fa-file-word', 'Convert PDF to WordPerfect', 'starter', 'active', 'pdf-to-wpd.php', '#2b5797', 46, 0, 'Convert to WPD'),
(39, 'PDF to WPS', 'pdf-to-wps', 'fas fa-file-word', 'Convert PDF to WPS document', 'starter', 'active', 'pdf-to-wps.php', '#2b5797', 47, 0, 'Convert to WPS'),
(40, 'PDF to Base64', 'pdf-to-base64', 'fas fa-code', 'Convert PDF to Base64 encoding', 'free', 'active', 'pdf-to-base64.php', '#667eea', 48, 0, 'Convert to Base64'),
(41, 'Add Blank Page', 'add-blank-page', 'fas fa-plus-square', 'Insert blank pages into PDF', 'free', 'active', 'add-blank-page.php', '#10b981', 60, 1, 'Add Blank Page'),
(42, 'Add Image to PDF', 'add-image-to-pdf', 'fas fa-image', 'Insert images into PDF', 'free', 'active', 'add-image-to-pdf.php', '#667eea', 61, 1, 'Add Image'),
(43, 'Add Page Number', 'add-page-number', 'fas fa-sort-numeric-down', 'Add page numbers to PDF', 'free', 'active', 'add-page-number.php', '#f59e0b', 62, 1, 'Add Page Numbers'),
(44, 'Add Watermark', 'add-watermark', 'fas fa-watermark', 'Add text or image watermark to PDF', 'free', 'active', 'add-watermark.php', '#8b5cf6', 63, 1, 'Add Watermark'),
(45, 'Edit PDF', 'edit-pdf', 'fas fa-edit', 'Edit PDF text and images', 'starter', 'active', 'edit-pdf.php', '#667eea', 64, 1, 'Edit PDF'),
(46, 'Extract PDF Images', 'extract-pdf-images', 'fas fa-images', 'Extract all images from PDF', 'free', 'active', 'extract-pdf-images.php', '#10b981', 65, 1, 'Extract Images'),
(47, 'Extract PDF Pages', 'extract-pdf-pages', 'fas fa-file-export', 'Extract specific pages from PDF', 'free', 'active', 'extract-pdf-pages.php', '#3b82f6', 66, 1, 'Extract Pages'),
(48, 'GrayScale PDF', 'grayscale-pdf', 'fas fa-adjust', 'Convert PDF to black and white', 'free', 'active', 'grayscale-pdf.php', '#6c757d', 67, 0, 'Convert to Grayscale'),
(49, 'Merge PDF & Images', 'merge-pdf-images', 'fas fa-object-group', 'Combine PDF and images into one document', 'free', 'active', 'merge-pdf-images.php', '#8b5cf6', 68, 1, 'Merge Files'),
(50, 'Merge PDFs', 'merge-pdfs', 'fas fa-object-group', 'Combine multiple PDF files into one', 'free', 'active', 'merge-pdfs.php', '#8b5cf6', 69, 1, 'Merge PDFs'),
(51, 'One Page PDF', 'one-page-pdf', 'fas fa-file', 'Create a single page PDF', 'free', 'active', 'one-page-pdf.php', '#667eea', 70, 0, 'Create PDF'),
(52, 'Organize PDF', 'organize-pdf', 'fas fa-sort', 'Organize PDF pages', 'free', 'active', 'organize-pdf.php', '#f59e0b', 71, 0, 'Organize'),
(53, 'Remove PDF Images', 'remove-pdf-images', 'fas fa-trash-alt', 'Remove images from PDF', 'free', 'active', 'remove-pdf-images.php', '#ef4444', 72, 0, 'Remove Images'),
(54, 'Remove PDF Pages', 'remove-pdf-pages', 'fas fa-trash', 'Delete pages from PDF', 'free', 'active', 'remove-pdf-pages.php', '#ef4444', 73, 1, 'Remove Pages'),
(55, 'Reverse PDF', 'reverse-pdf', 'fas fa-arrow-down', 'Reverse page order in PDF', 'free', 'active', 'reverse-pdf.php', '#667eea', 74, 0, 'Reverse Pages'),
(56, 'Rotate PDF', 'rotate-pdf', 'fas fa-undo-alt', 'Rotate PDF pages', 'free', 'active', 'rotate-pdf.php', '#10b981', 75, 1, 'Rotate PDF'),
(57, 'Split PDF', 'split-pdf', 'fas fa-cut', 'Split PDF into multiple files', 'free', 'active', 'split-pdf.php', '#ef4444', 76, 1, 'Split PDF'),
(58, 'Translate PDF', 'translate-pdf', 'fas fa-language', 'Translate PDF to different languages', 'pro', 'active', 'translate-pdf.php', '#8b5cf6', 77, 1, 'Translate PDF'),
(59, 'N-up PDF', 'nup-pdf', 'fas fa-th', 'Arrange multiple pages on one sheet', 'starter', 'active', 'nup-pdf.php', '#667eea', 78, 0, 'N-up Layout'),
(60, 'Duplicate Page Adder', 'duplicate-page-adder', 'fas fa-copy', 'Duplicate pages in PDF', 'free', 'active', 'duplicate-page-adder.php', '#10b981', 79, 0, 'Duplicate Pages'),
(61, 'PDF Rasterizer', 'pdf-rasterizer', 'fas fa-ruler', 'Rasterize PDF pages to images', 'starter', 'active', 'pdf-rasterizer.php', '#f59e0b', 80, 0, 'Rasterize'),
(62, 'PDF Sanitizer', 'pdf-sanitizer', 'fas fa-broom', 'Remove hidden data from PDF', 'starter', 'active', 'pdf-sanitizer.php', '#10b981', 81, 0, 'Sanitize PDF'),
(63, 'Blank Page Remover', 'blank-page-remover', 'fas fa-trash', 'Remove blank pages from PDF', 'free', 'active', 'blank-page-remover.php', '#ef4444', 82, 1, 'Remove Blank Pages'),
(64, 'Change PDF DPI', 'change-pdf-dpi', 'fas fa-chart-line', 'Change PDF resolution', 'starter', 'active', 'change-pdf-dpi.php', '#667eea', 83, 0, 'Change DPI'),
(65, 'Compress PDF', 'compress-pdf', 'fas fa-compress-alt', 'Reduce PDF file size', 'free', 'active', 'compress-pdf.php', '#f59e0b', 84, 1, 'Compress PDF'),
(66, 'Crop PDF', 'crop-pdf', 'fas fa-crop', 'Crop PDF pages', 'free', 'active', 'crop-pdf.php', '#10b981', 85, 1, 'Crop PDF'),
(67, 'Web Optimized PDF', 'web-optimized-pdf', 'fas fa-globe', 'Optimize PDF for web viewing', 'free', 'active', 'web-optimized-pdf.php', '#3b82f6', 86, 0, 'Optimize'),
(68, 'Protect PDF', 'protect-pdf', 'fas fa-lock', 'Add password protection to PDF', 'starter', 'active', 'protect-pdf.php', '#ef4444', 90, 1, 'Protect PDF'),
(69, 'Redact PDF', 'redact-pdf', 'fas fa-black-tie', 'Remove sensitive information from PDF', 'pro', 'active', 'redact-pdf.php', '#ef4444', 91, 1, 'Redact PDF'),
(70, 'Sign PDF', 'sign-pdf', 'fas fa-pen', 'Add digital signature to PDF', 'starter', 'active', 'sign-pdf.php', '#10b981', 92, 1, 'Sign PDF'),
(71, 'Unlock PDF', 'unlock-pdf', 'fas fa-unlock-alt', 'Remove password from PDF', 'pro', 'active', 'unlock-pdf.php', '#10b981', 93, 1, 'Unlock PDF'),
(72, 'JPG to Word', 'jpg-to-word', 'fas fa-file-word', 'Convert JPG image to Word document', 'free', 'active', 'jpg-to-word.php', '#2b5797', 100, 1, 'Convert to Word'),
(73, 'Coming Soon Tool 1', 'coming-soon-1', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-1.php', '#6c757d', 200, 0, 'Coming Soon'),
(74, 'Coming Soon Tool 2', 'coming-soon-2', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-2.php', '#6c757d', 201, 0, 'Coming Soon'),
(75, 'Coming Soon Tool 3', 'coming-soon-3', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-3.php', '#6c757d', 202, 0, 'Coming Soon'),
(76, 'Coming Soon Tool 4', 'coming-soon-4', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-4.php', '#6c757d', 203, 0, 'Coming Soon'),
(77, 'Coming Soon Tool 5', 'coming-soon-5', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-5.php', '#6c757d', 204, 0, 'Coming Soon'),
(78, 'Coming Soon Tool 6', 'coming-soon-6', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-6.php', '#6c757d', 205, 0, 'Coming Soon'),
(79, 'Coming Soon Tool 7', 'coming-soon-7', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-7.php', '#6c757d', 206, 0, 'Coming Soon'),
(80, 'Coming Soon Tool 8', 'coming-soon-8', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-8.php', '#6c757d', 207, 0, 'Coming Soon'),
(81, 'Coming Soon Tool 9', 'coming-soon-9', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-9.php', '#6c757d', 208, 0, 'Coming Soon'),
(82, 'Coming Soon Tool 10', 'coming-soon-10', 'fas fa-clock', 'New tool coming soon!', 'free', 'active', 'coming-soon-10.php', '#6c757d', 209, 0, 'Coming Soon');

-- --------------------------------------------------------

--
-- Table structure for table `usage_logs`
--

CREATE TABLE `usage_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `tool_id` int(11) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `session_id` varchar(255) DEFAULT NULL,
  `used_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `plan_id` int(11) DEFAULT '1',
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_expires` datetime DEFAULT NULL,
  `status` enum('active','banned') DEFAULT 'active',
  `is_admin` tinyint(1) DEFAULT '0',
  `remember_token` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `plan_id`, `is_admin`, `status`) VALUES
(1, 'Administrator', 'admin@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 3, 1, 'active');

-- --------------------------------------------------------

--
-- Indexes
--

ALTER TABLE `banned_ips`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ip_address` (`ip_address`);

ALTER TABLE `blog_posts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

ALTER TABLE `faqs`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `menus`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `newsletter`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

ALTER TABLE `pages`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

ALTER TABLE `payment_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `requested_plan_id` (`requested_plan_id`);

ALTER TABLE `plans`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

ALTER TABLE `subscriptions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `plan_id` (`plan_id`);

ALTER TABLE `tools`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

ALTER TABLE `usage_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tool_id` (`tool_id`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT
--

ALTER TABLE `banned_ips`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
ALTER TABLE `blog_posts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
ALTER TABLE `faqs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
ALTER TABLE `menus`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;
ALTER TABLE `newsletter`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
ALTER TABLE `pages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;
ALTER TABLE `payment_requests`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
ALTER TABLE `plans`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;
ALTER TABLE `settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;
ALTER TABLE `subscriptions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
ALTER TABLE `tools`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=83;
ALTER TABLE `usage_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints
--

ALTER TABLE `subscriptions`
  ADD CONSTRAINT `subscriptions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `subscriptions_ibfk_2` FOREIGN KEY (`plan_id`) REFERENCES `plans` (`id`);

ALTER TABLE `usage_logs`
  ADD CONSTRAINT `usage_logs_ibfk_1` FOREIGN KEY (`tool_id`) REFERENCES `tools` (`id`) ON DELETE CASCADE;

ALTER TABLE `payment_requests`
  ADD CONSTRAINT `payment_requests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `payment_requests_ibfk_2` FOREIGN KEY (`requested_plan_id`) REFERENCES `plans` (`id`);

COMMIT;