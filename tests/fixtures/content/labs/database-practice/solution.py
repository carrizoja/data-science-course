import sqlite3
import pandas as pd

connection = sqlite3.connect("shop.db")
df = pd.read_sql("SELECT product FROM sales WHERE units > 3", connection)
