object ScalaReadings {
  def read(token: String): Either[String, Int] =
    token.toIntOption.toRight("missing integer").flatMap { value =>
      if (value < 0) Left("outside range") else Right(value)
    }

  def main(args: Array[String]): Unit = {
    val tokens = if (args.isEmpty) Array("0", "words", "-1") else args
    tokens.foreach { token =>
      val message = read(token) match {
        case Left(reason) => reason
        case Right(value) => s"accepted ($value)"
      }
      println(s"$token: $message")
    }
  }
}
