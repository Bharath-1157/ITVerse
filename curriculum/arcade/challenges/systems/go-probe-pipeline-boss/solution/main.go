package main

import (
	"bufio"
	"fmt"
	"os"
	"regexp"
	"strconv"
	"strings"
	"sync"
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

var targetPattern = regexp.MustCompile(`^[a-z][a-z0-9-]{0,31}$`)
var samplePattern = regexp.MustCompile(`^[0-9]{1,5}$`)

func analyze(job job) result {
	rejected := result{index: job.index}
	target, rawSamples, found := strings.Cut(job.raw, "|")
	if !found || !targetPattern.MatchString(target) {
		return rejected
	}
	samples := strings.Split(rawSamples, ",")
	if len(samples) > 32 {
		return rejected
	}
	peak := 0
	for _, raw := range samples {
		if !samplePattern.MatchString(raw) {
			return rejected
		}
		latency, err := strconv.Atoi(raw)
		if err != nil || latency > 60000 {
			return rejected
		}
		if latency > peak {
			peak = latency
		}
	}
	label := "healthy"
	if peak > 250 {
		label = "slow"
	}
	return result{job.index, fmt.Sprintf("%s|%d|%d|%s", target, len(samples), peak, label), true}
}

func run(rows []string) []result {
	jobs := make(chan job)
	results := make(chan result)
	var workers sync.WaitGroup
	workers.Add(3)
	for worker := 0; worker < 3; worker++ {
		go func() {
			defer workers.Done()
			for item := range jobs {
				results <- analyze(item)
			}
		}()
	}
	go func() {
		for index, row := range rows {
			jobs <- job{index, row}
		}
		close(jobs)
	}()
	go func() {
		workers.Wait()
		close(results)
	}()
	ordered := make([]result, len(rows))
	for outcome := range results {
		ordered[outcome.index] = outcome
	}
	return ordered
}

func main() {
	scanner := bufio.NewScanner(os.Stdin)
	scanner.Buffer(make([]byte, 512), 512)
	rows := make([]string, 0)
	for scanner.Scan() {
		rows = append(rows, scanner.Text())
		if len(rows) > 128 {
			fmt.Fprintln(os.Stderr, "cannot read probe batch")
			os.Exit(2)
		}
	}
	if scanner.Err() != nil {
		fmt.Fprintln(os.Stderr, "cannot read probe batch")
		os.Exit(2)
	}
	outcomes := run(rows)
	for index, outcome := range outcomes {
		if !outcome.valid {
			fmt.Fprintf(os.Stderr, "invalid probe at line %d\n", index+1)
			os.Exit(2)
		}
	}
	for _, outcome := range outcomes {
		fmt.Println(outcome.text)
	}
}
