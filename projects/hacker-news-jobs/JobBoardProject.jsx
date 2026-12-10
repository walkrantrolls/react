import "./JobBoardProject.css";

export default function JobBoardProject() {
  return (
    <iframe
      className="job-board-project-frame"
      src={`${import.meta.env.BASE_URL}jobs-demo.html`}
      title="Hacker News Jobs Board demo"
    />
  );
}
