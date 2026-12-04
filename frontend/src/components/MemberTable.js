
function formatDate(value) {
  return value
    ? value.replace("T", " ").slice(0, 19)
    : "-";
}

export default function MemberTable({
  members,
  search,
  onSearch,
  onRefresh,
  onEdit,
  onDelete,
  loading,
  busy,
}) {
  return (
    <section className="panel table-panel">
      <div className="panel-heading">
        <span className="eyebrow">MEMBER DIRECTORY</span>
        <h2>회원 목록</h2>
        <p>등록된 회원 정보를 조회하고 관리합니다.</p>
      </div>

      <div className="table-toolbar">
        <input
          type="search"
          aria-label="회원 검색"
          placeholder="이름, 이메일, 전화번호 검색"
          value={search}
          onChange={(event) =>
            onSearch(event.target.value)
          }
        />

        <button
          type="button"
          className="button secondary"
          onClick={onRefresh}
          disabled={loading || busy}
        >
          새로고침
        </button>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>회원 정보</th>
              <th>전화번호</th>
              <th>등록일</th>
              <th>수정일</th>
              <th>관리</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  회원 정보를 불러오는 중입니다.
                </td>
              </tr>
            ) : members.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  표시할 회원이 없습니다.
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <tr key={member.id}>
                  <td>
                    <span className="id-badge">
                      {member.id}
                    </span>
                  </td>

                  <td>
                    <div className="member-profile">
                      <div className="avatar">
                        {Array.from(member.name)[0]}
                      </div>

                      <div>
                        <strong>{member.name}</strong>
                        <small>{member.email}</small>
                      </div>
                    </div>
                  </td>

                  <td>{member.phone}</td>
                  <td>{formatDate(member.created_at)}</td>
                  <td>{formatDate(member.updated_at)}</td>

                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="button edit"
                        disabled={busy}
                        onClick={() => onEdit(member.id)}
                      >
                        수정
                      </button>

                      <button
                        type="button"
                        className="button danger"
                        disabled={busy}
                        onClick={() => onDelete(member)}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        검색 결과 {members.length}명
      </div>
    </section>
  );
}
