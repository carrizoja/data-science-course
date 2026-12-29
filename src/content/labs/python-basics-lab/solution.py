scores = [8, 5, 10, 7]
total = 0
highest = scores[0]
passed = 0
for score in scores:
    total = total + score
    if score > highest:
        highest = score
    if score >= 6:
        passed = passed + 1
average = total / len(scores)
print(total)
print(average)
print(highest)
print(passed)
