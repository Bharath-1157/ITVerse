<?php
declare(strict_types=1);

function stockFor(string $label, array $stock): ?int {
    return $stock[$label] ?? null;
}

$stock = ['cable' => 3, 'adapter' => 0];
$labels = array_slice($argv, 1);
if ($labels === []) {
    $labels = ['cable', 'adapter', 'ghost'];
}

foreach ($labels as $label) {
    $value = stockFor($label, $stock);
    echo $label, ': ', $value === null ? 'missing' : (string) $value, PHP_EOL;
}
