fun main(args: Array<String>) {
    val labels = args.ifEmpty { arrayOf("green", "blue", "green") }
    val counts = labels.groupingBy { label -> label }.eachCount()
    for ((label, count) in counts.toSortedMap()) {
        println("$label: $count")
    }
}
