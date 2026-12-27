labels = ARGV.empty? ? %w[north south north] : ARGV
counts = Hash.new(0)

labels.each do |label|
  counts[label] += 1
end

counts.keys.sort.each do |label|
  puts "#{label}: #{counts[label]}"
end

puts "missing: #{counts['missing']}, stored: #{counts.key?('missing')}"
