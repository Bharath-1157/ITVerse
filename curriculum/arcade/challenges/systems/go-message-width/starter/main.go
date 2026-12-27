package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	scanner := bufio.NewScanner(os.Stdin)
	scanner.Buffer(make([]byte, 512), 512)
	for scanner.Scan() {
		line := scanner.Text()
		// TODO: validate UTF-8 and print a byte count and code-point count.
		fmt.Printf("%d|%d\n", len(line), len(line))
	}
	// TODO: distinguish a scan error from a complete input.
}
