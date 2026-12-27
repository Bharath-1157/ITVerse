package main

import (
	"bufio"
	"fmt"
	"os"
)

type job struct {
	index int
	raw   string
}

type result struct {
	index int
	text  string
	valid bool
}

func analyze(job job) result {
	// TODO: validate target and samples and calculate the peak and class.
	return result{index: job.index}
}

func main() {
	scanner := bufio.NewScanner(os.Stdin)
	scanner.Buffer(make([]byte, 512), 512)
	rows := make([]string, 0)
	for scanner.Scan() {
		rows = append(rows, scanner.Text())
	}
	if scanner.Err() != nil || len(rows) > 128 {
		fmt.Fprintln(os.Stderr, "cannot read probe batch")
		os.Exit(2)
	}
	// TODO: dispatch to three workers, close results, and publish in order.
	for index, row := range rows {
		outcome := analyze(job{index, row})
		if outcome.valid {
			fmt.Println(outcome.text)
		}
	}
}
