#!/usr/bin/env bash
export LC_ALL=C
declare -A states=()
declare -a order=()
pattern='^(register|finish)\|([A-Za-z][A-Za-z0-9_-]{0,31})$'
line_number=0
while IFS= read -r record || [[ -n $record ]]; do
    ((line_number += 1))
    # TODO: validate with pattern and read the BASH_REMATCH captures.
    # TODO: register an ID or finalize it, rejecting invalid updates.
done
# TODO: publish the ordered report after the whole batch is valid.
