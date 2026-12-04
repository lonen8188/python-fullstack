
import { useCallback, useEffect, useState } from "react";
import { memberApi } from "@/lib/memberApi";

function getErrorMessage(error) {
  const messages = {
    duplicate_email: "이미 등록된 이메일입니다.",
    member_not_found: "존재하지 않는 회원입니다.",
    internal_server_error: "서버 내부 오류가 발생했습니다.",
  };

  if (error instanceof TypeError) {
    return "서버에 연결할 수 없습니다.";
  }

  return (
    messages[error.code] ||
    error.message ||
    "요청 처리 중 오류가 발생했습니다."
  );
}

export function useMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      const data = await memberApi.getAll();
      setMembers(data);
      setNotice("회원 목록을 불러왔습니다.");
      return true;
    } catch (error) {
      setError(getErrorMessage(error));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  async function getMember(id) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      return await memberApi.getById(id);
    } catch (error) {
      setError(getErrorMessage(error));
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function saveMember(data, id = null) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (id === null) {
        const created = await memberApi.create(data);

        setMembers((previous) =>
          [...previous, created].sort((a, b) => a.id - b.id)
        );

        setNotice("회원이 등록되었습니다.");
      } else {
        const updated = await memberApi.update(id, data);

        setMembers((previous) =>
          previous.map((member) =>
            member.id === id ? updated : member
          )
        );

        setNotice("회원 정보가 수정되었습니다.");
      }

      return true;
    } catch (error) {
      setError(getErrorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function deleteMember(id) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await memberApi.remove(id);

      setMembers((previous) =>
        previous.filter((member) => member.id !== id)
      );

      setNotice("회원이 삭제되었습니다.");
      return true;
    } catch (error) {
      setError(getErrorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    members,
    loading,
    busy,
    error,
    notice,
    loadMembers,
    getMember,
    saveMember,
    deleteMember,
  };
}
