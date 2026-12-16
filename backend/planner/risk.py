"""Risk rules from the brief. Levels: 0 Low .. 4 No Travel."""
LEVELS = ["Low", "Moderate", "High", "Severe", "No Travel"]


def wind_level(mph):
    return sum(mph >= t for t in (25, 35, 45, 55))


def rain_level(rate):  # in/hr; exactly 1.00 is still Severe
    return sum(rate >= t for t in (0.10, 0.25, 0.50)) + (rate > 1.00)


def snow_level(rate):  # in/hr; exactly 3.0 is still Severe
    return sum(rate >= t for t in (0.5, 1.0, 2.0)) + (rate > 3.0)


def classify(wind, rain, snow, load_lb):
    w = wind_level(wind)
    if w == 3 and load_lb > 30_000:
        w = 4
    elif w == 2 and load_lb > 40_000:
        w = 3
    return max(w, rain_level(rain), snow_level(snow))


def intensity(wind, rain, snow):
    """Continuous 0..4 value so the heatmap shades smoothly."""
    def scale(v, stops):
        lo = 0
        for i, hi in enumerate(stops):
            if v < hi:
                return i + (v - lo) / (hi - lo)
            lo = hi
        return 4
    return round(max(scale(wind, (25, 35, 45, 55)),
                     scale(rain, (.1, .25, .5, 1)),
                     scale(snow, (.5, 1, 2, 3))), 2)
