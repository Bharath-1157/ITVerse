parse_reading <- function(token) {
  if (identical(token, "NA")) {
    return(NA_real_)
  }
  suppressWarnings(as.numeric(token))
}

tokens <- commandArgs(trailingOnly = TRUE)
if (length(tokens) == 0L) {
  tokens <- c("0", "NA", "6")
}
readings <- vapply(tokens, parse_reading, numeric(1))
present <- readings[!is.na(readings)]

cat(sprintf("Observed: %d\nMissing: %d\n", length(present), sum(is.na(readings))))
if (length(present) > 0L) {
  cat(sprintf("Mean: %.2f\n", mean(present)))
} else {
  cat("Mean: unavailable\n")
}
