import re

from models.member import Member
from exceptions import (
    ValidationError,
    MemberNotFoundError
)


class MemberService:
    EMAIL_PATTERN = re.compile(
        r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    )

    PHONE_PATTERN = re.compile(
        r"^[0-9+()\-\s]+$"
    )

    def __init__(self, repository):
        self.repository = repository

    def _validate_member(self, data):
        if not isinstance(data, dict):
            raise ValidationError(
                "JSON object is required"
            )

        limits = {
            "name": 50,
            "email": 100,
            "phone": 20
        }

        validated = {}

        for field, max_length in limits.items():
            value = data.get(field)

            if not isinstance(value, str):
                raise ValidationError(
                    f"{field} must be a string"
                )

            value = value.strip()

            if not value:
                raise ValidationError(
                    f"{field} is required"
                )

            if len(value) > max_length:
                raise ValidationError(
                    f"{field} must not exceed "
                    f"{max_length} characters"
                )

            validated[field] = value

        if not self.EMAIL_PATTERN.fullmatch(
            validated["email"]
        ):
            raise ValidationError(
                "Invalid email format"
            )

        if (
            not self.PHONE_PATTERN.fullmatch(
                validated["phone"]
            )
            or not any(
                char.isdigit()
                for char in validated["phone"]
            )
        ):
            raise ValidationError(
                "Invalid phone format"
            )

        return validated

    def get_members(self):
        return self.repository.find_all()

    def get_member(self, member_id):
        member = self.repository.find_by_id(member_id)

        if member is None:
            raise MemberNotFoundError(
                "Member not found"
            )

        return member

    def create_member(self, data):
        validated = self._validate_member(data)

        member = Member(
            name=validated["name"],
            email=validated["email"],
            phone=validated["phone"]
        )

        return self.repository.create(member)

    def update_member(self, member_id, data):
        validated = self._validate_member(data)

        member = Member(
            id=member_id,
            name=validated["name"],
            email=validated["email"],
            phone=validated["phone"]
        )

        updated_member = self.repository.update(member)

        if updated_member is None:
            raise MemberNotFoundError(
                "Member not found"
            )

        return updated_member

    def delete_member(self, member_id):
        deleted = self.repository.delete(member_id)

        if not deleted:
            raise MemberNotFoundError(
                "Member not found"
            )
