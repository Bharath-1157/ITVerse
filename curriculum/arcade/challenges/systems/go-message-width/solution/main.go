package main

import (
	"bufio"
	"fmt"
	"os"
	"unicode/utf8"
)

func main() {
	scanner := bufio.NewScanner(os.Stdin)
	scanner.Buffer(make([]byte, 512), 512)
	lineNumber := 0
	for scanner.Scan() {
		lineNumber++
		line := scanner.Text()
		if !utf8.ValidString(line) {
			fmt.Fprintf(os.Stderr, "invalid UTF-8 at line %d\n", lineNumber)
			os.Exit(2)
		}
		fmt.Printf("%d|%d\n", len(line), utf8.RuneCountInString(line))
	}
	if scanner.Err() != nil {
		fmt.Fprintln(os.Stderr, "cannot read messages")
		os.Exit(2)
	}
}
