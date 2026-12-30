import csv

total_loans = 0
pages = 0
rows = 0
with open("books.csv") as file:
    for row in csv.DictReader(file):
        total_loans = total_loans + int(row["loans"])
        pages = pages + int(row["pages"])
        rows = rows + 1
average_pages = pages / rows

print(total_loans)
print(average_pages)
