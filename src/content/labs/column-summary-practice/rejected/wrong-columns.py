import pandas as pd

books = pd.read_csv("books.csv")
total_loans = books["pages"].sum()
average_pages = books["loans"].mean()
print(total_loans)
print(average_pages)
