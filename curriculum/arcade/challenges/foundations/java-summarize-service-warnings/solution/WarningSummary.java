import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.TreeMap;

public final class WarningSummary {
    private record Event(String service, boolean warning) {}

    private static Event parse(String line) {
        String[] fields = line.strip().split("\\s+");
        if (fields.length != 2 || !fields[0].matches("[a-z]{1,10}")
                || !(fields[1].equals("WARN") || fields[1].equals("INFO"))) {
            throw new IllegalArgumentException("invalid event");
        }
        return new Event(fields[0], fields[1].equals("WARN"));
    }

    private static Map<String, Integer> warnings(BufferedReader input) throws IOException {
        Map<String, Integer> counts = new TreeMap<>();
        String line;
        while ((line = input.readLine()) != null) {
            Event event = parse(line);
            if (event.warning()) {
                counts.merge(event.service(), 1, Math::addExact);
            }
        }
        return counts;
    }

    public static void main(String[] args) throws IOException {
        try (var input = new BufferedReader(new InputStreamReader(
                System.in, StandardCharsets.UTF_8))) {
            var result = warnings(input);
            if (result.isEmpty()) {
                System.out.println("none");
            }
            result.forEach((name, count) -> System.out.println(name + "=" + count));
        } catch (IllegalArgumentException exception) {
            System.err.println(exception.getMessage());
            System.exit(1);
        }
    }
}
