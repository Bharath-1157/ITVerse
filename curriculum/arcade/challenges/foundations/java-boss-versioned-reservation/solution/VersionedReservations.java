import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Executors;

public final class VersionedReservations {
    private record Request(int expected, String sku, int quantity) {}

    private static Request parse(String line) {
        String[] fields = line.strip().split("\\s+");
        if (fields.length != 4 || !fields[0].equals("reserve")
                || !fields[1].matches("[0-9]{1,9}")
                || !(fields[2].equals("bolt") || fields[2].equals("relay"))
                || !fields[3].matches("[0-9]{1,9}")) {
            return null;
        }
        int quantity = Integer.parseInt(fields[3]);
        if (quantity == 0) {
            return null;
        }
        return new Request(Integer.parseInt(fields[1]), fields[2], quantity);
    }

    private static final class Inventory {
        private final Map<String, Integer> available =
                new TreeMap<>(Map.of("bolt", 10, "relay", 3));
        private int version;

        synchronized String reserve(Request request) {
            if (request.expected() != version) {
                return "STALE";
            }
            int count = available.get(request.sku());
            if (request.quantity() > count) {
                return "INSUFFICIENT";
            }
            available.put(request.sku(), count - request.quantity());
            ++version;
            return "OK " + version;
        }

        synchronized String snapshot() {
            return "v=" + version + " bolt=" + available.get("bolt")
                    + " relay=" + available.get("relay");
        }
    }

    private static String race(Inventory inventory, int expected)
            throws InterruptedException, ExecutionException {
        var start = new CyclicBarrier(2);
        Callable<String> reserveOneBolt = () -> {
            start.await();
            return inventory.reserve(new Request(expected, "bolt", 1));
        };

        try (var workers = Executors.newFixedThreadPool(2)) {
            var first = workers.submit(reserveOneBolt);
            var second = workers.submit(reserveOneBolt);
            String left = first.get();
            String right = second.get();
            return left.compareTo(right) <= 0
                    ? left + " | " + right
                    : right + " | " + left;
        }
    }

    public static void main(String[] args)
            throws IOException, InterruptedException, ExecutionException {
        var inventory = new Inventory();
        try (var input = new BufferedReader(new InputStreamReader(
                System.in, StandardCharsets.UTF_8))) {
            String line;
            while ((line = input.readLine()) != null) {
                if (line.strip().equals("snapshot")) {
                    System.out.println(inventory.snapshot());
                    continue;
                }
                String[] command = line.strip().split("\\s+");
                if (command.length == 2 && command[0].equals("race")
                        && command[1].matches("[0-9]{1,9}")) {
                    System.out.println(race(inventory, Integer.parseInt(command[1])));
                    continue;
                }
                Request request = parse(line);
                System.out.println(request == null ? "INVALID" : inventory.reserve(request));
            }
        }
    }
}
