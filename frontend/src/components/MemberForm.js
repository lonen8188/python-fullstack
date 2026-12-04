
import { useState } from "react";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
};

export default function MemberForm({
  member,
  busy,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(() =>
    member
      ? {
          name: member.name,
          email: member.email,
          phone: member.phone,
        }
      : { ...EMPTY_FORM }
  );

  const editing = member !== null;

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const data = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    };

    const success = await onSave(
      data,
      editing ? member.id : null
    );

    if (success && !editing) {
      setForm({ ...EMPTY_FORM });
    }
  }

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <span className="eyebrow">
          {editing ? "EDIT MEMBER" : "NEW MEMBER"}
        </span>
        <h2>{editing ? "회원 정보 수정" : "신규 회원 등록"}</h2>
        <p>
          {editing
            ? `회원 ID ${member.id}의 정보를 수정합니다.`
            : "등록할 회원의 정보를 입력하세요."}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">이름</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="홍길동"
            maxLength={50}
            required
            disabled={busy}
          />
        </div>

        <div className="field">
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="member@example.com"
            maxLength={100}
            required
            disabled={busy}
          />
        </div>

        <div className="field">
          <label htmlFor="phone">전화번호</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="010-1234-5678"
            maxLength={20}
            required
            disabled={busy}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="button primary"
            disabled={busy}
          >
            {busy
              ? "처리 중..."
              : editing
                ? "수정 저장"
                : "회원 등록"}
          </button>

          <button
            type="button"
            className="button secondary"
            disabled={busy}
            onClick={() => {
              setForm({ ...EMPTY_FORM });
              onCancel();
            }}
          >
            {editing ? "수정 취소" : "초기화"}
          </button>
        </div>
      </form>
    </section>
  );
}
