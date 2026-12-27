SELECT services.id, COUNT(checks.service_id) AS failures
FROM services
LEFT JOIN checks
  ON checks.service_id = services.id AND checks.outcome = 'fail'
GROUP BY services.id
ORDER BY services.id;
