local arrivals = #arg == 0 and { "west", "east", "west" } or arg
local counts = {}
for _, label in ipairs(arrivals) do
  counts[label] = (counts[label] or 0) + 1
end

local names = {}
for label, _ in pairs(counts) do
  names[#names + 1] = label
end

table.sort(names)
for _, label in ipairs(names) do
  print(label .. ": " .. counts[label])
end
