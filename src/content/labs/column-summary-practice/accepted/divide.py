import pandas as pd

books = pd.read_csv("books.csv")
loans = books["loans"]
pages = books["pages"]
total_loans = sum(loans)
average_pages = pages.sum() / len(pages)

print(total_loans)
print(average_pages)
