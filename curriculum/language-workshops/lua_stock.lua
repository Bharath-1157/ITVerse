local stock = { cable = 3, adapter = 0 }
local labels = #arg == 0 and { "cable", "adapter", "unknown" } or arg

for _, label in ipairs(labels) do
  local value = stock[label]
  if value == nil then
    print(label .. ": not recorded")
  elseif value == 0 then
    print(label .. ": sold out")
  else
    print(label .. ": in stock (" .. value .. ")")
  end
end
