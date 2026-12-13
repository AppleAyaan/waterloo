"""Shared lighting across EV2 and the upper EV3 wings over its roof."""
import envtwo
import envthree


def lights():
    yield from envtwo.lights()
    yield from envthree.lights()
