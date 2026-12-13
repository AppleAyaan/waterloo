"""Small sources which are not ceiling diffusers in Physics."""


def lights():
    # Drink cooler, lobby light box and the lit worktops in 143.
    yield 154.287, 0.851, 128.126, 1.993, 0.516, 0.5
    yield 154.012, 1.914, 128.031, 1.041, 0.019, 0.632
    for x in [127.111, 130.34, 140.219]:
        yield x, 1.877, 126.591, 1.726, 0.494, 0.64
    # Warm white companion strips in the two east stairwells.
    for y in [3.037, 6.783, 10.619]:
        yield 175.569, y, 47.238, 5.664, 0.218, 1.116
        yield 175.831, y, 83.233, 6.071, 0.234, 1.095
        yield 176.12, y, 149.604, 5.073, 0.251, 1.036
