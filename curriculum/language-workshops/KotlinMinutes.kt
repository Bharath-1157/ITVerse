fun readMinutes(token: String): String {
    val minutes = token.toIntOrNull() ?: return "missing integer"
    return if (minutes in 0..60) "accepted" else "outside range"
}

fun main(args: Array<String>) {
    val input = args.ifEmpty { arrayOf("0", "words", "61") }
    input.forEach { token ->
        println("$token: ${readMinutes(token)}")
    }
}
