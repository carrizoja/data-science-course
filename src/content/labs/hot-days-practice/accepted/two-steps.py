import numpy as np

temperatures = np.array([28, 33, 30, 35, 24, 31, 29])

is_hot = temperatures > 30
hot_days = is_hot.sum()
average = temperatures.sum() / len(temperatures)
print(hot_days)
print(average)
