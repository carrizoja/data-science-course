import numpy as np

prices = np.array([3, 2, 5])
units = np.array([10, 20, 4])

income = units * prices
total = sum(income)
print(total)
