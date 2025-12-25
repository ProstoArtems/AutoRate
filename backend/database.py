import sqlite3
from pathlib import Path
import logging

logger = logging.getLogger(__name__)
DB_PATH = Path(__file__).parent / "autorate.db"

class Database:
    def __init__(self):
        self.conn = None
    
    def get_connection(self):
        if self.conn is None:
            self.conn = sqlite3.connect(DB_PATH)
            self.conn.row_factory = sqlite3.Row
        return self.conn
    
    def execute(self, query, params=()):
        conn = self.get_connection()
        cursor = conn.cursor()
        cursor.execute(query, params)
        conn.commit()
        return cursor
    
    def fetch_one(self, query, params=()):
        cursor = self.execute(query, params)
        result = cursor.fetchone()
        if result:
            return dict(result)
        return None
    
    def fetch_all(self, query, params=()):
        cursor = self.execute(query, params)
        results = cursor.fetchall()
        return [dict(row) for row in results]
    
    def close(self):
        if self.conn:
            self.conn.close()

db = Database()