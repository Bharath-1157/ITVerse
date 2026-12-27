let supplied = Array(CommandLine.arguments.dropFirst())
let tokens = supplied.isEmpty ? ["17", "zero", "0", "101"] : supplied

for token in tokens {
    if let value = Int(token) {
        let result = (0...100).contains(value) ? "accepted" : "outside range"
        print("\(token): \(result)")
    } else {
        print("\(token): missing integer")
    }
}
