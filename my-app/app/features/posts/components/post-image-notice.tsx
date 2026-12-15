import styles from "./post-image-notice.module.css";

export default function PostImageNotice() {
  return (
    <p className={styles.notice} role="note">
      Cover image unavailable.
    </p>
  );
}
