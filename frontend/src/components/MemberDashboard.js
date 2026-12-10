
"use client";

import { useState } from "react";
import { useMembers } from "@/hooks/useMembers";
import MemberStats from "@/components/MemberStats";
import MemberForm from "@/components/MemberForm";
import MemberTable from "@/components/MemberTable";

export default function MemberDashboard() {
  const {
    members,
    loading,
    busy,
    error,
    notice,
    loadMembers,
    getMember,
    saveMember,
    deleteMember,
  } = useMembers();

  const [search, setSearch] = useState("");
  const [editingMember, setEditingMember] = useState(null);
  const [formVersion, setFormVersion] = useState(0);

  const locked = busy || loading;

  const keywords = search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filteredMembers = members.filter((member) => {
    const searchableValues = [
      member.name,
      member.email,
      member.phone,
    ].map((value) => (value ?? "").toLowerCase());

    return keywords.every((keyword) =>
      searchableValues.some((value) =>
        value.includes(keyword)
      )
    );
  });

  async function handleEdit(id) {
    const member = await getMember(id);

    if (member) {
      setEditingMember(member);
      setFormVersion((previous) => previous + 1);
    }
  }

  function handleCancel() {
    setEditingMember(null);
    setFormVersion((previous) => previous + 1);
  }

  async function handleSave(data, id) {
    const success = await saveMember(data, id);

    if (success) {
      handleCancel();
    }

    return success;
  }

  async function handleDelete(member) {
    const confirmed = window.confirm(
      `${member.name} 회원을 삭제하시겠습니까?`
    );

    if (!confirmed) {
      return;
    }

    const success = await deleteMember(member.id);

    if (success && editingMember?.id === member.id) {
      handleCancel();
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">PF</div>
          <div>
            <strong>PYTHON FULLSTACK</strong>
            <small>AI CLASSROOM PROJECT</small>
          </div>
        </div>

        <span className="environment-badge">
          MEMBER MANAGEMENT
        </span>
      </header>

      <main className="main-container">
        <section className="hero">
          <div>
            <span className="eyebrow">
              FULL STACK APPLICATION
            </span>
            <h1>AI Vision 회원관리 시스템</h1>
            <p>
              회원 정보를 등록하고 조회하며
              수정 및 삭제할 수 있습니다.
            </p>
          </div>

          <div className="tech-stack">
            <span>Next.js</span>
            <span>React</span>
            <span>Flask</span>
            <span>MariaDB</span>
          </div>
        </section>

        <MemberStats
          total={members.length}
          filtered={filteredMembers.length}
          loading={loading}
          busy={busy}
          error={error}
        />

        {error && (
          <div className="message error" role="alert">
            {error}
          </div>
        )}

        {notice && !error && (
          <div className="message success" role="status">
            {notice}
          </div>
        )}

        <div className="workspace">
          <MemberForm
            key={formVersion}
            member={editingMember}
            busy={locked}
            onSave={handleSave}
            onCancel={handleCancel}
          />

          <MemberTable
            members={filteredMembers}
            search={search}
            onSearch={setSearch}
            onRefresh={loadMembers}
            onEdit={handleEdit}
            onDelete={handleDelete}
            loading={loading}
            busy={locked}
          />
        </div>
      </main>

      <footer className="footer">
        Python Fullstack · React + Next.js · Flask · MariaDB
      </footer>
    </div>
  );
}
