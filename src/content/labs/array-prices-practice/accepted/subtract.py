import numpy as np

prices = np.array([4, 10, 6, 8])

discount = prices * 0.5
sale_prices = prices - discount
print(sale_prices)
