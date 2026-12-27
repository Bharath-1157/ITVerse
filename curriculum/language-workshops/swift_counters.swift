struct ValueCounter {
    var count: Int
}

final class SharedCounter {
    var count: Int

    init(count: Int) {
        self.count = count
    }
}

func showCounters(start: Int) {
    let left = ValueCounter(count: start)
    var right = left
    right.count += 3
    print("values: \(left.count), \(right.count)")

    let owner = SharedCounter(count: start)
    let alias = owner
    alias.count += 3
    print("references: \(owner.count), \(alias.count)")
}

let start = CommandLine.arguments.dropFirst().first.flatMap { Int($0) } ?? 2

if (0...100).contains(start) {
    showCounters(start: start)
} else {
    print("start outside range")
}
