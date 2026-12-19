function Message({ type = "error", children, onRetry }) {
  return (
    <div className={`message message-${type}`} role={type === "error" ? "alert" : "status"}>
      <span>{children}</span>
      {onRetry && (
        <button type="button" className="link-button" onClick={onRetry}>Réessayer</button>
      )}
    </div>
  );
}

export default Message;
