class Member:
    def __init__(
        self,
        name,
        email,
        phone,
        id=None,
        created_at=None,
        updated_at=None
    ):
        self.id = id
        self.name = name
        self.email = email
        self.phone = phone
        self.created_at = created_at
        self.updated_at = updated_at

    @classmethod
    def from_dict(cls, data):
        return cls(
            id=data.get("id"),
            name=data["name"],
            email=data["email"],
            phone=data["phone"],
            created_at=data.get("created_at"),
            updated_at=data.get("updated_at")
        )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at is not None
                else None
            ),
            "updated_at": (
                self.updated_at.isoformat()
                if self.updated_at is not None
                else None
            )
        }
