#!/usr/bin/env bash
line_number=0
while IFS= read -r line || [[ -n $line ]]; do
    ((line_number += 1))
    # TODO: split on the first pipe, validate, and print only failures.
done
