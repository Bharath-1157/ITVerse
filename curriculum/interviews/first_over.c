#include <assert.h>
#include <stdbool.h>
#include <stddef.h>
#include <stdio.h>

static bool first_over(const int *values, size_t count, int threshold,
                       size_t *index)
{
    for (size_t i = 0; i < count; ++i) {
        if (values[i] > threshold) {
            *index = i;
            return true;
        }
    }

    return false;
}

int main(void)
{
    const int values[] = {14, 17, 19, 19};
    const size_t count = sizeof values / sizeof values[0];
    size_t position = 99;

    assert(first_over(values, count, 17, &position) && position == 2);
    assert(first_over(values, count, 13, &position) && position == 0);
    position = 99;
    assert(!first_over(values, count, 19, &position) && position == 99);
    assert(!first_over(NULL, 0, 0, &position) && position == 99);

    puts("first_over: 4 cases passed");
    return 0;
}
