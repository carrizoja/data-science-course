import numpy as np

temperatures = np.array([28, 33, 30, 35, 24, 31, 29])

hot_days = 0
for temperature in temperatures:
    if temperature > 30:
        hot_days = hot_days + 1

average = sum(temperatures) / len(temperatures)
print(hot_days)
print(average)
