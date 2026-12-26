import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lost">
      <p className="mark" lang="sa">
        स्मृति
      </p>
      <h1>This page has blown away.</h1>
      <p>The books are all still here.</p>
      <Link className="act main" href="/">
        Back to the books
      </Link>
    </main>
  );
}
