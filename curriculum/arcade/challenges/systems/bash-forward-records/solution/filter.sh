#!/usr/bin/env bash
line_number=0
while IFS= read -r line || [[ -n $line ]]; do
    ((line_number += 1))
    state=${line%%|*}
    label=${line#*|}
    if [[ $line != *'|'* || -z $label || ( $state != FAIL && $state != PASS ) ]]; then
        printf 'invalid record at line %d\n' "$line_number" >&2
        exit 2
    fi
    if [[ $state == FAIL ]]; then
        printf '%s\n' "$label"
    fi
done
