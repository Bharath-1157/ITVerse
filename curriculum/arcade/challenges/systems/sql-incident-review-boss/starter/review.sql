WITH resolved AS (
    SELECT id, team, severity, minutes
    FROM incidents
    WHERE outcome = 'resolved'
)
-- TODO: calculate totals and a rank-one row per team using resolved.
SELECT teams.name, 0 AS resolved_count, 0 AS total_minutes, NULL AS winning_id
FROM teams
ORDER BY teams.name;
