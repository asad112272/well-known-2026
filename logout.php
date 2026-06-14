<?php
// Save as logout.php in root directory
session_start();
session_destroy();
header('Location: index.php');
exit;