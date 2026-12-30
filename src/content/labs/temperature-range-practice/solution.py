week = [18.2, 21.4, 15.1, 19.8]

def temperature_range(temperatures):
    return round(max(temperatures) - min(temperatures), 1)

difference = temperature_range(week)
print(difference)
