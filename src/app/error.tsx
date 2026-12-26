"use client";

import { Act } from "@/components/Icon";

/** Whatever breaks while a page is drawn, nobody is left in front of an empty window. What was read is kept. */
export default function Torn({ retry }: { retry: () => void }) {
  return (
    <main className="lost">
      <p className="mark" lang="sa">
        स्मृति
      </p>
      <h1>A page has torn.</h1>
      <p>What you read and made is kept. Open the books again.</p>
      <Act main name="again" label="Open them again" onClick={retry} />
    </main>
  );
}
