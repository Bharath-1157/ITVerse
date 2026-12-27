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
    Summary staged = {0};

    for (;;) {
        unsigned int high;
        unsigned int low;
        OctetRead status = read_octet(input, &high);
        if (status == OCTET_END) {
            *out = staged;
            return SCAN_OK;
        }
        if (status == OCTET_BAD) {
            return BAD_OCTET;
        }

        status = read_octet(input, &low);
        if (status != OCTET_OK) {
            return status == OCTET_END ? SHORT_HEADER : BAD_OCTET;
        }
        const unsigned long length = 256UL * high + low;
        if (length == 0 || length > 8) {
            return BAD_LENGTH;
        }
        if (staged.frames == 32) {
            return FRAME_LIMIT;
        }

        for (unsigned long i = 0; i < length; ++i) {
            unsigned int octet;
            status = read_octet(input, &octet);
            if (status != OCTET_OK) {
                return status == OCTET_END ? SHORT_BODY : BAD_OCTET;
            }
            staged.sum += octet;
        }
        staged.bytes += (size_t)length;
        ++staged.frames;
    }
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
