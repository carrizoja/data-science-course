import sqlite3
import pandas as pd

connection = sqlite3.connect("shop.db")
sales = pd.read_sql("SELECT * FROM sales", connection)
df = sales[sales["units"] > 3]
