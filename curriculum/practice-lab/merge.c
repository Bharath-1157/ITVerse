#include <ctype.h>
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>

enum { CAPACITY = 12 };
struct stream {
    long time[CAPACITY];
    size_t length;
};

static int parse_stream(const char *text, struct stream *stream) {
    stream->length = 0;
    while (*text != '\0') {
        const char *digit = text + (*text == '+' || *text == '-');
        if (stream->length == CAPACITY || !isdigit((unsigned char)*digit)) {
            return 0;
        }

        char *end;
        errno = 0;
        long value = strtol(text, &end, 10);
        if (errno || value < -50 || value > 50 || (*end != '\0' && *end != ',') ||
            (stream->length && value < stream->time[stream->length - 1])) {
            return 0;
        }
        stream->time[stream->length++] = value;
        if (*end == '\0') {
            return 1;
        }
        text = end + 1;
        if (*text == '\0') {
            return 0;
        }
    }
    return 1;
}

static void emit(char label, size_t index, long time, int *first) {
    printf("%s%c%zu@%ld", *first ? "" : " ", label, index, time);
    *first = 0;
}

static void merge(const struct stream *a, const struct stream *b) {
    size_t i = 0;
    size_t j = 0;
    int first = 1;

    while (i < a->length && j < b->length) {
        if (a->time[i] <= b->time[j]) {
            emit('A', i, a->time[i], &first);
            i++;
        } else {
            emit('B', j, b->time[j], &first);
            j++;
        }
    }
    while (i < a->length) {
        emit('A', i, a->time[i], &first);
        i++;
    }
    while (j < b->length) {
        emit('B', j, b->time[j], &first);
        j++;
    }
    putchar('\n');
}

int main(int argc, char **argv) {
    struct stream a;
    struct stream b;
    if (argc != 3 || !parse_stream(argv[1], &a) || !parse_stream(argv[2], &b)) {
        fputs("Expected two ordered comma-separated streams of up to 12 integers in [-50, 50].\n", stderr);
        return 2;
    }
    merge(&a, &b);
    return 0;
}
