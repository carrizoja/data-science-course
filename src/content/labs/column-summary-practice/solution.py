import pandas as pd

books = pd.read_csv("books.csv")
total_loans = books["loans"].sum()
average_pages = books["pages"].mean()

print(total_loans)
print(average_pages)
