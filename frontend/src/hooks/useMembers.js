
import { useCallback, useEffect, useState } from "react";
import { memberApi } from "@/lib/memberApi";

// 서버 오류를 사용자 안내 메시지로 변환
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

// 회원관리 상태 및 API 통신 관리
export function useMembers() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // 수동 새로고침 처리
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

  // 화면 최초 실행 시 회원 목록 조회
  useEffect(() => {
    let active = true;

    async function initializeMembers() {
      try {
        // 초기 상태값을 그대로 사용하고
        // 서버 응답을 받은 후 상태를 변경한다.
        const data = await memberApi.getAll();

        if (!active) {
          return;
        }

        setMembers(data);
        setNotice("회원 목록을 불러왔습니다.");
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initializeMembers();

    // Effect 정리 이후 이전 응답의 상태 변경 방지
    return () => {
      active = false;
    };
  }, []);

  // 개별 회원 정보 조회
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

  // 회원 등록 및 수정
  async function saveMember(data, id = null) {
    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (id === null) {
        // 신규 회원 등록
        const created = await memberApi.create(data);

        setMembers((previous) =>
          [...previous, created].sort((a, b) => a.id - b.id)
        );

        setNotice("회원이 등록되었습니다.");
      } else {
        // 기존 회원 정보 수정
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

  // 회원 삭제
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

  // 화면 구성 요소에 상태 및 기능 제공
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
