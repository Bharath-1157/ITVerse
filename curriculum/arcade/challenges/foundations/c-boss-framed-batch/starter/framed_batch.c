#include <stddef.h>
#include <stdio.h>
#include <string.h>

typedef enum {
    SCAN_OK, BAD_OCTET, SHORT_HEADER, SHORT_BODY, BAD_LENGTH, FRAME_LIMIT
} Scan;

typedef enum { OCTET_OK, OCTET_END, OCTET_BAD } OctetRead;

typedef struct {
    size_t frames;
    size_t bytes;
    unsigned long sum;
} Summary;

static int digit(char value)
{
    const char lower[] = "0123456789abcdef";
    const char upper[] = "0123456789ABCDEF";
    const char *position = strchr(lower, value);
    if (position) {
        return (int)(position - lower);
    }
    position = strchr(upper, value);
    return position ? (int)(position - upper) : -1;
}

static OctetRead read_octet(FILE *input, unsigned int *out)
{
    char token[4];
    const int result = fscanf(input, "%3s", token);
    if (result != 1) {
        return feof(input) && !ferror(input) ? OCTET_END : OCTET_BAD;
    }
    if (strlen(token) != 2) {
        return OCTET_BAD;
    }
    const int high = digit(token[0]);
    const int low = digit(token[1]);
    if (high < 0 || low < 0) {
        return OCTET_BAD;
    }
    *out = (unsigned int)(16 * high + low);
    return OCTET_OK;
}

static Scan scan_batch(FILE *input, Summary *out)
{
    /* TODO: Parse headers and bodies until a clean frame boundary at EOF. */
    unsigned int first;
    if (read_octet(input, &first) == OCTET_BAD) {
        return BAD_OCTET;
    }
    *out = (Summary){0};
    return SCAN_OK;
}

int main(void)
{
    const char *messages[] = {
        "", "invalid hex octet", "truncated header", "truncated payload",
        "frame length out of range", "too many frames"
    };
    Summary result = {0};
    const Scan status = scan_batch(stdin, &result);
    if (status != SCAN_OK) {
        fprintf(stderr, "%s\n", messages[status]);
        return 1;
    }
    printf("frames=%zu bytes=%zu sum=%lu\n", result.frames, result.bytes, result.sum);
    return 0;
}
