#!/usr/bin/env bash
export LC_ALL=C
declare -A states=()
declare -a order=()
pattern='^(register|finish)\|([A-Za-z][A-Za-z0-9_-]{0,31})$'
line_number=0
invalid() {
    printf 'invalid handoff at line %d\n' "$line_number" >&2
    exit 2
}
while IFS= read -r record || [[ -n $record ]]; do
    ((line_number += 1))
    [[ $record =~ $pattern ]] || invalid
    action=${BASH_REMATCH[1]}
    id=${BASH_REMATCH[2]}
    if [[ $action == register ]]; then
        [[ -z ${states[$id]} ]] || invalid
        states[$id]=pending
        order+=("$id")
    else
        [[ ${states[$id]} == pending ]] || invalid
        states[$id]=ready
    fi
done
for id in "${order[@]}"; do
    printf '%s|%s\n' "$id" "${states[$id]}"
done
