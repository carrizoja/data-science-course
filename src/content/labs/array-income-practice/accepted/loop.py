import numpy as np

prices = np.array([3, 2, 5])
units = np.array([10, 20, 4])

income = []
for position in range(len(prices)):
    income.append(prices[position] * units[position])

total = 0
for value in income:
    total = total + value
print(total)
