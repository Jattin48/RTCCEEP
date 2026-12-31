function Avatar({ label, color = "violet", small = false }) {
  return (
    <span className={`avatar ${color} ${small ? "avatar-small" : ""}`}>
      {label}
    </span>
  );
}

export default Avatar;
