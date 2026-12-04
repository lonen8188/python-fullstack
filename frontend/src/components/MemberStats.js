
export default function MemberStats({
  total,
  filtered,
  loading,
  busy,
  error,
}) {
  const status = loading
    ? "조회 중"
    : busy
      ? "처리 중"
      : error
        ? "확인 필요"
        : "준비 완료";

  return (
    <section className="stats-grid">
      <article className="stat-card">
        <span className="stat-label">TOTAL MEMBERS</span>
        <strong>{total}</strong>
        <span>전체 등록 회원</span>
      </article>

      <article className="stat-card">
        <span className="stat-label">SEARCH RESULTS</span>
        <strong>{filtered}</strong>
        <span>현재 검색 결과</span>
      </article>

      <article className="stat-card">
        <span className="stat-label">APPLICATION</span>
        <strong className="status-value">{status}</strong>
        <span>애플리케이션 상태</span>
      </article>
    </section>
  );
}
