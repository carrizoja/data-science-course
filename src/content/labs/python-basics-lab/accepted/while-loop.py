scores = [8, 5, 10, 7]
total = 0
highest = scores[0]
passed = 0
index = 0
while index < len(scores):
    score = scores[index]
    total = total + score
    if highest < score:
        highest = score
    if score >= 6:
        passed = passed + 1
    index = index + 1
average = total / len(scores)
print(total)
print(average)
print(highest)
print(passed)
