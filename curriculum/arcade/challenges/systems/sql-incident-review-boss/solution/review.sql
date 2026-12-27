WITH resolved AS (
    SELECT id, team, severity, minutes
    FROM incidents
    WHERE outcome = 'resolved'
), totals AS (
    SELECT team, COUNT(*) AS resolved_count, SUM(minutes) AS total_minutes
    FROM resolved
    GROUP BY team
), ranking AS (
    SELECT team, id,
           ROW_NUMBER() OVER (PARTITION BY team ORDER BY severity DESC, id ASC) AS position
    FROM resolved
)
SELECT teams.name, COALESCE(totals.resolved_count, 0),
       COALESCE(totals.total_minutes, 0), ranking.id
FROM teams
LEFT JOIN totals ON totals.team = teams.name
LEFT JOIN ranking ON ranking.team = teams.name AND ranking.position = 1
ORDER BY teams.name;
