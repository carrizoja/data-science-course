import numpy as np

prices = np.array([3, 2, 5])
units = np.array([10, 20, 4])

income = prices * units
total = prices.sum() * units.sum()
print(total)
