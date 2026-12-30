def total_price(price, units):
    answer = 0
    for unit in range(units):
        answer = answer + price
    return answer

total = total_price(4, 3)
print(total)
