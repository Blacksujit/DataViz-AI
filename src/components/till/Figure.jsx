// Any number shown to the user: mono with tabular digits, optionally stamped as checked against the file or flagged as not in it.
export default function Figure({ children, checked, flagged, className = "" }) {
  return (
    <span className={"fig " + (flagged ? "flagged " : "") + className}>
      {children}
      {checked && <span className="stamp ml-2 align-middle">CHECKED</span>}
      {flagged && <span className="sr-only"> (not in your file)</span>}
    </span>
  );
}
