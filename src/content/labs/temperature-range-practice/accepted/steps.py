week = [18.2, 21.4, 15.1, 19.8]

def temperature_range(temperatures):
    highest = temperatures[0]
    lowest = temperatures[0]
    for temperature in temperatures:
        if temperature > highest:
            highest = temperature
        if temperature < lowest:
            lowest = temperature
    return round(highest - lowest, 1)

difference = temperature_range(week)
print(difference)
