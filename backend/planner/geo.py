from math import asin, cos, radians, sin, sqrt


def miles(a, b):
    """Great-circle distance between (lat, lon) points."""
    la1, lo1, la2, lo2 = map(radians, (*a, *b))
    h = sin((la2 - la1) / 2) ** 2 + cos(la1) * cos(la2) * sin((lo2 - lo1) / 2) ** 2
    return 7917.5 * asin(sqrt(h))


def sample(line, total, step):
    """[(mile, (lat, lon))] every `step` miles of road distance, plus the end."""
    cum = [0]
    for a, b in zip(line, line[1:]):
        cum.append(cum[-1] + miles(a, b))
    scale = total / (cum[-1] or 1)  # match the router's road distance
    out, i = [], 0
    marks = [n * step for n in range(int(total // step) + 1)]
    if total - marks[-1] > 1:
        marks.append(total)
    for m in marks:
        while i < len(line) - 2 and cum[i + 1] * scale < m:
            i += 1
        span = (cum[i + 1] - cum[i]) * scale
        f = min(max((m - cum[i] * scale) / span, 0), 1) if span else 0
        out.append((m, tuple(line[i][k] + f * (line[i + 1][k] - line[i][k]) for k in (0, 1))))
    return out
