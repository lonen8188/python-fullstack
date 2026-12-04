from contextlib import contextmanager

import pymysql
from pymysql.cursors import DictCursor


class Database:
    def __init__(self, config):
        self.config = config

    def get_connection(self):
        return pymysql.connect(
            host=self.config.DB_HOST,
            port=self.config.DB_PORT,
            user=self.config.DB_USER,
            password=self.config.DB_PASSWORD,
            database=self.config.DB_NAME,
            charset="utf8mb4",
            cursorclass=DictCursor,
            autocommit=False,
            connect_timeout=5,
            read_timeout=10,
            write_timeout=10
        )

    @contextmanager
    def transaction(self):
        connection = self.get_connection()

        try:
            yield connection
            connection.commit()

        except Exception:
            connection.rollback()
            raise

        finally:
            connection.close()
