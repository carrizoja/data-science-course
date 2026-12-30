import numpy as np

temperatures = np.array([28, 33, 30, 35, 24, 31, 29])

hot_days = (temperatures * (temperatures > 30)).sum()
average = temperatures.mean()
print(hot_days)
print(average)
