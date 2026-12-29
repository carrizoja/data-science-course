temperature = 15
if temperature < 0:
    label = "Freezing"
else:
    if temperature < 20:
        label = "Cool"
    else:
        label = "Warm"
print(label)
