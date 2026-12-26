import { SOURCE } from "@/components/Home";
import { Smriti } from "@/components/Smriti";
import { canTalk } from "@/lib/talk";
import { paintFonts } from "./fonts";

export default function Page() {
  return (
    <>
      <Smriti fonts={paintFonts} canTalk={canTalk()} />
      <noscript>
        <style>{".stage { display: none }"}</style>
        <div className="lost">
          <p className="mark">स्मृति</p>
          <p>
            SMRITI paints with JavaScript, and this browser has it switched off. With it, you read a page aloud in English or any of ten Indian languages, and the painting beside it plays every word. You can talk to the people in the book, tell it back from memory, find any free
            classic, and make a book from a story told aloud, a photo, a PDF or a child’s drawing.
          </p>
          <p>
            <a href="/demo.mp4">Watch the film</a>, or <a href={SOURCE}>read how it works</a>.
          </p>
        </div>
      </noscript>
    </>
  );
}
