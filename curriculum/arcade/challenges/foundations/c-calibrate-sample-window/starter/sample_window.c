#include <ctype.h>
#include <stddef.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

enum { MAX_SAMPLES = 8 };

static size_t longest_run(const int *values, size_t count, int threshold)
{
    /* TODO: Keep the current run length and the longest run seen so far. */
    (void)values;
    (void)count;
    (void)threshold;
    return 0;
}

static int read_integer(const char **cursor, int minimum, int maximum, int *out)
{
    char *end;
    const long value = strtol(*cursor, &end, 10);
    if (end == *cursor || value < minimum || value > maximum ||
        (*end != '\0' && !isspace((unsigned char)*end))) {
        return 0;
    }

    *cursor = end;
    *out = (int)value;
    return 1;
}

int main(void)
{
    char line[128];
    int values[MAX_SAMPLES];
    int count;
    int threshold;

    if (!fgets(line, sizeof line, stdin) ||
        (!strchr(line, '\n') && !feof(stdin))) {
        goto invalid;
    }

    const char *cursor = line;
    if (!read_integer(&cursor, 0, MAX_SAMPLES, &count) ||
        !read_integer(&cursor, -1000, 1000, &threshold)) {
        goto invalid;
    }
    for (int i = 0; i < count; ++i) {
        if (!read_integer(&cursor, -1000, 1000, &values[i])) {
            goto invalid;
        }
    }
    while (isspace((unsigned char)*cursor)) {
        ++cursor;
    }
    if (*cursor != '\0') {
        goto invalid;
    }

    printf("%zu\n", longest_run(values, (size_t)count, threshold));
    return 0;

invalid:
    fputs("invalid sample window\n", stderr);
    return 1;
}
