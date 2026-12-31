import sqlite3
import pandas as pd

connection = sqlite3.connect("shop.db")
df = pd.DataFrame({"product": ["juice"]})
