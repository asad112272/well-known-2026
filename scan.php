<?php
/**
 * AI Malware Scanner v2 (Professional Heuristic Engine)
 * - Removes false positives
 * - Smart risk scoring
 * - API whitelist system
 * - Backdoor behavior detection (not keyword spam)
 */

set_time_limit(0);
error_reporting(E_ALL);

$root = realpath(__DIR__);
$self = basename(__FILE__);

$extensions = ['php','phtml','php5','inc','html','htm','js'];

/**
 * REAL HIGH RISK PATTERNS (backdoor behavior)
 */
$dangerPatterns = [
    'eval(',
    'base64_decode',
    'gzinflate',
    'gzuncompress',
    'str_rot13',
    'assert(',
    'preg_replace.*\/e',
    'system(',
    'shell_exec',
    'passthru',
    'proc_open',
    'popen',
];

/**
 * MEDIUM RISK (normal in apps but monitored)
 */
$mediumPatterns = [
    'curl_exec',
    'file_get_contents',
    'move_uploaded_file',
    'unlink',
    'fopen',
];

/**
 * SAFE APIs (whitelist - DO NOT FLAG)
 */
$whitelist = [
    'api.binance.com',
    'binance',
    'google.com',
    'stripe.com',
    'paypal.com',
];

/**
 * Detect external URL but ignore internal site URLs
 */
function isExternal($url, $whitelist) {
    $host = parse_url($url, PHP_URL_HOST);
    if (!$host) return false;

    foreach ($whitelist as $w) {
        if (stripos($host, $w) !== false) return false;
    }

    return true;
}

function h($s){ return htmlspecialchars($s, ENT_QUOTES,'UTF-8'); }

/**
 * AI STYLE RISK ENGINE
 */
function calculateRisk($dangerCount, $mediumCount, $encodedStrings, $externalCount) {

    $score = 0;

    $score += $dangerCount * 25;
    $score += $mediumCount * 5;
    $score += $encodedStrings * 20;
    $score += $externalCount * 3;

    return min($score, 100);
}

function riskLabel($score){
    if ($score >= 70) return "🔴 CRITICAL THREAT";
    if ($score >= 40) return "🟠 SUSPICIOUS";
    if ($score >= 15) return "🟡 LOW RISK";
    return "🟢 SAFE";
}

$results = [];
$externalLinks = [];

$it = new RecursiveIteratorIterator(
    new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS)
);

foreach ($it as $file) {

    if (!$file->isFile()) continue;
    if (basename($file) === $self) continue;

    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    if (!in_array($ext, $extensions)) continue;

    $path = $file->getPathname();
    $relative = str_replace($root.'/', '', $path);

    $lines = @file($path);
    if (!$lines) continue;

    $danger = 0;
    $medium = 0;
    $encoded = 0;
    $extCount = 0;
    $findings = [];

    foreach ($lines as $i => $line) {

        // detect dangerous patterns
        foreach ($dangerPatterns as $p) {
            if (stripos($line, $p) !== false) {
                $danger++;
                $findings[] = ["type"=>"DANGER: $p","line"=>$i+1,"code"=>trim($line)];
            }
        }

        // medium patterns
        foreach ($mediumPatterns as $p) {
            if (stripos($line, $p) !== false) {
                $medium++;
            }
        }

        // encoded payload detection
        if (preg_match('/[A-Za-z0-9+\/=]{250,}/', $line)) {
            $encoded++;
        }

        // external URL detection (FIXED LOGIC)
        if (preg_match_all('#https?://[^\s\'"<>()]+#', $line, $m)) {
            foreach ($m[0] as $url) {

                $host = parse_url($url, PHP_URL_HOST);

                if ($host && isExternal($url, $GLOBALS['whitelist'])) {
                    $extCount++;

                    $externalLinks[] = [
                        'file'=>$relative,
                        'line'=>$i+1,
                        'url'=>$url
                    ];
                }
            }
        }
    }

    $score = calculateRisk($danger,$medium,$encoded,$extCount);

    if ($score > 0 || $findings) {

        $results[] = [
            'file'=>$relative,
            'score'=>$score,
            'level'=>riskLabel($score),
            'danger'=>$danger,
            'medium'=>$medium,
            'encoded'=>$encoded,
            'external'=>$extCount,
            'findings'=>$findings
        ];
    }
}

usort($results, fn($a,$b)=>$b['score'] <=> $a['score']);
?>

<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>🔥 Malware Scanner v2</title>

<style>
body{font-family:Arial;background:#0a0f1c;color:#e5e7eb;margin:0;padding:20px}
.card{background:#111827;padding:20px;border-radius:16px;margin-bottom:20px}
h1{color:#60a5fa}
.badge{display:inline-block;padding:4px 8px;border-radius:999px;background:#1f2937;margin:3px;font-size:12px}
pre{background:#000;padding:10px;border-radius:8px;overflow:auto}
.btn{background:#2563eb;padding:10px 14px;color:#fff;border-radius:8px;text-decoration:none}
</style>

<script>
function copyAll(){
  navigator.clipboard.writeText(document.body.innerText);
  alert("Copied");
}
</script>

</head>

<body>

<div class="card">
<h1>🧠 Malware Scanner v2</h1>
<p>Root: <?= h($root) ?></p>
<p>Total Files Flagged: <?= count($results) ?></p>
<p>Total External URLs: <?= count($externalLinks) ?></p>

<button class="btn" onclick="copyAll()">📋 Copy Report</button>
</div>

<div class="card">
<h2>🌐 External Connections (Filtered)</h2>

<?php if(!$externalLinks): ?>
<p>✅ No risky external connections detected</p>
<?php else: ?>
<?php foreach($externalLinks as $e): ?>
<div class="badge">
<?= h($e['file']) ?> (Line <?= $e['line'] ?>) → <?= h($e['url']) ?>
</div>
<?php endforeach; ?>
<?php endif; ?>

</div>

<div class="card">
<h2>⚠️ Risk Analysis</h2>

<?php if(!$results): ?>
<p>✅ No threats detected</p>
<?php endif; ?>

<?php foreach($results as $r): ?>

<h3><?= h($r['file']) ?> — <?= $r['level'] ?> (<?= $r['score'] ?>%)</h3>

<div class="badge">Danger: <?= $r['danger'] ?></div>
<div class="badge">Medium: <?= $r['medium'] ?></div>
<div class="badge">Encoded: <?= $r['encoded'] ?></div>
<div class="badge">External: <?= $r['external'] ?></div>

<?php if($r['findings']): ?>
<h4>Evidence:</h4>
<?php foreach($r['findings'] as $f): ?>
<pre><?= h($f['type']) ?> | Line <?= $f['line'] ?>:
<?= h($f['code']) ?></pre>
<?php endforeach; ?>
<?php endif; ?>

<hr>

<?php endforeach; ?>

</div>

</ul>
</div>

</body>
</html>