tokens = case System.argv() do
  [] -> ["3", "words", "0"]
  supplied -> supplied
end

tasks = Enum.map(tokens, fn token ->
  Task.async(fn ->
    case Integer.parse(token) do
      {value, ""} -> "#{token}: squared #{value * value}"
      _ -> "#{token}: missing integer"
    end
  end)
end)

Enum.each(tasks, fn task -> IO.puts(Task.await(task)) end)
