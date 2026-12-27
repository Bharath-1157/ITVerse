minimum = Integer(ARGV.fetch(0, "7"), exception: false)
if minimum.nil?
  warn "minimum must be an integer"
  exit 2
end

readings = [3, 7, 10]
retained = readings.select { |value| value >= minimum }
labels = retained.map { |value| "reading=#{value}" }
puts(labels.empty? ? "no matches" : labels.join(", "))
puts "source: #{readings.join(', ')}"
