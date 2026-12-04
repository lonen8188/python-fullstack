from pymysql.err import IntegrityError

from models.member import Member
from exceptions import DuplicateEmailError


class MemberRepository:
    SELECT_FIELDS = """
        SELECT id, name, email, phone,
               created_at, updated_at
        FROM members
    """

    def __init__(self, database):
        self.database = database

    def _find_by_id(self, cursor, member_id):
        sql = self.SELECT_FIELDS + " WHERE id = %s"

        cursor.execute(sql, (member_id,))
        row = cursor.fetchone()

        if row is None:
            return None

        return Member.from_dict(row)

    def find_all(self):
        sql = self.SELECT_FIELDS + " ORDER BY id"

        with self.database.transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(sql)
                rows = cursor.fetchall()

                return [
                    Member.from_dict(row)
                    for row in rows
                ]

    def find_by_id(self, member_id):
        with self.database.transaction() as connection:
            with connection.cursor() as cursor:
                return self._find_by_id(cursor, member_id)

    def create(self, member):
        sql = """
            INSERT INTO members (name, email, phone)
            VALUES (%s, %s, %s)
        """

        try:
            with self.database.transaction() as connection:
                with connection.cursor() as cursor:
                    cursor.execute(
                        sql,
                        (
                            member.name,
                            member.email,
                            member.phone
                        )
                    )

                    member_id = cursor.lastrowid

                    return self._find_by_id(cursor, member_id)

        except IntegrityError as error:
            if error.args[0] == 1062:
                raise DuplicateEmailError(
                    "Email already exists"
                ) from error

            raise

    def update(self, member):
        sql = """
            UPDATE members
            SET name = %s,
                email = %s,
                phone = %s
            WHERE id = %s
        """

        try:
            with self.database.transaction() as connection:
                with connection.cursor() as cursor:
                    cursor.execute(
                        sql,
                        (
                            member.name,
                            member.email,
                            member.phone,
                            member.id
                        )
                    )

                    return self._find_by_id(
                        cursor,
                        member.id
                    )

        except IntegrityError as error:
            if error.args[0] == 1062:
                raise DuplicateEmailError(
                    "Email already exists"
                ) from error

            raise

    def delete(self, member_id):
        sql = "DELETE FROM members WHERE id = %s"

        with self.database.transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(sql, (member_id,))

                return cursor.rowcount > 0

