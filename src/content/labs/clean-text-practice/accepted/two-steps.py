product = "  Iced COFFEE "

def clean(text):
    text = text.lower()
    text = text.strip()
    return text

product = clean(product)
print(product)
