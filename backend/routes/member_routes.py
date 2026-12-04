from flask import (
    Blueprint,
    jsonify,
    request,
    url_for
)

from exceptions import ValidationError


def create_member_blueprint(service):
    blueprint = Blueprint(
        "members",
        __name__,
        url_prefix="/api/members"
    )

    def get_json_data():
        if not request.is_json:
            raise ValidationError(
                "Content-Type must be application/json"
            )

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            raise ValidationError(
                "Valid JSON object is required"
            )

        return data

    @blueprint.get("")
    def get_members():
        members = service.get_members()

        return jsonify([
            member.to_dict()
            for member in members
        ]), 200

    @blueprint.get("/<int:member_id>")
    def get_member(member_id):
        member = service.get_member(member_id)

        return jsonify(member.to_dict()), 200

    @blueprint.post("")
    def create_member():
        data = get_json_data()

        member = service.create_member(data)

        response = jsonify(member.to_dict())
        response.status_code = 201

        response.headers["Location"] = url_for(
            "members.get_member",
            member_id=member.id
        )

        return response

    @blueprint.put("/<int:member_id>")
    def update_member(member_id):
        data = get_json_data()

        member = service.update_member(
            member_id,
            data
        )

        return jsonify(member.to_dict()), 200

    @blueprint.delete("/<int:member_id>")
    def delete_member(member_id):
        service.delete_member(member_id)

        return "", 204

    return blueprint
