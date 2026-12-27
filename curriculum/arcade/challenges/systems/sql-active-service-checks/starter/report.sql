-- Keep one report row for every row in services.
-- TODO: attach failed checks and replace this placeholder count.
SELECT id, 0 AS failures
FROM services
ORDER BY id;
