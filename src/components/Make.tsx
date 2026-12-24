"use client";

import { useEffect, useRef, useState } from "react";
import type { Director } from "@/engine/director";
import type { View } from "@/engine/view";
import { PAGE_MAX, PAGE_MIN } from "@/lib/page-limits";
import { Orb } from "./Orb";

const ACCEPT = "image/*,audio/*,.opus,.pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** A world of the reader's own: told aloud, typed, drawn, or taken from a book. */
export function Make({ v, d }: { v: View; d: Director }) {
  const [camera, setCamera] = useState(false);
  const [over, setOver] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const page = useRef<HTMLTextAreaElement>(null);
  const n = v.draft.trim().length;
  const busy = v.thinking || v.telling;

  // While a story is told, the newest words stay in sight.
  useEffect(() => {
    if (v.telling && page.current) page.current.scrollTop = page.current.scrollHeight;
  }, [v.draft, v.telling]);

  const choose = (
    <input
      ref={file}
      type="file"
      hidden
      accept={ACCEPT}
      onChange={(e) => {
        const chosen = e.target.files?.[0];
        e.target.value = "";
        setCamera(false);
        if (chosen) void d.bring(chosen);
      }}
    />
  );
  if (camera)
    return (
      <>
        {choose}
        <Camera
          close={() => setCamera(false)}
          open={() => file.current?.click()}
          take={(photo) => {
            setCamera(false);
            void d.bring(photo);
          }}
        />
      </>
    );

  return (
    <form
      className="make"
      data-over={over ? "" : undefined}
      data-busy={v.thinking ? "" : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (n < PAGE_MIN || busy) return;
        if (page.current) d.stage?.gather(page.current.getBoundingClientRect());
        void d.makePage();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const dropped = e.dataTransfer.files[0];
        if (dropped) void d.bring(dropped);
      }}
    >
      {choose}
      <h2>Make your own world</h2>
      {v.book > 0 ? (
        <StartAt pages={v.book} busy={v.thinking} read={(p) => void d.readFrom(p)} />
      ) : (
        <>
          {!v.thinking && (
            <Orb on={v.telling} start={() => void d.tellStory()} stop={() => void d.endStory()} label="Tell a story aloud">
              {v.telling ? "I am listening" : "Tell me a story"}
              <small>{v.telling ? "Tap when the story ends" : "in any Indian language, or English"}</small>
            </Orb>
          )}
          <Notice v={v} />
          {(!v.thinking || n > 0) && (
            <textarea
              ref={page}
              aria-label="Your story or page"
              value={v.draft}
              readOnly={busy}
              maxLength={PAGE_MAX}
              onChange={(e) => d.write(e.target.value)}
              placeholder={v.telling ? "Go on. Your words will appear here." : "or write it here"}
            />
          )}
        </>
      )}
      {v.thinking && (
        <p className="busy" role="status">
          {v.doing}
        </p>
      )}
      {!busy && v.book === 0 && (
        <>
          {n >= PAGE_MIN ? (
            <div className="row">
              <button className="main">Make it a world</button>
            </div>
          ) : n > 0 ? (
            <p className="quiet">A little more. Three or four sentences make a good world.</p>
          ) : (
            <p>
              or show me a drawing, a page or a voice note,{" "}
              <button type="button" onClick={() => setCamera(true)}>
                with the camera
              </button>{" "}
              or{" "}
              <button type="button" onClick={() => file.current?.click()}>
                from a file
              </button>
            </p>
          )}
          <p className="quiet">
            {v.told ? "The voice in this recording will tell the story. It stays in this browser." : "What you make is sent to Sarvam AI to be understood, and kept only in this browser."}
          </p>
        </>
      )}
    </form>
  );
}

/** What went wrong, said where the reader is looking. */
export const Notice = ({ v }: { v: View }) =>
  v.notice && (
    <p className="notice" role="alert">
      {v.notice}
    </p>
  );

function StartAt({ pages, busy, read }: { pages: number; busy: boolean; read: (page: number) => void }) {
  const [page, setPage] = useState("1");
  if (busy) return null;
  return (
    <>
      <label className="line">
        This book has {pages} pages. Where shall I start?{" "}
        <input
          type="number"
          min={1}
          max={pages}
          value={page}
          autoFocus
          onChange={(e) => setPage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            read(Number(page));
          }}
        />
      </label>
      <div className="row">
        <button type="button" className="main" onClick={() => read(Number(page))}>
          Read from here
        </button>
      </div>
    </>
  );
}

function Camera({ take, close, open }: { take: (photo: Blob) => void; close: () => void; open: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"opening" | "on" | "none">("opening");
  /** Both hands hold the page, so the picture is taken three breaths later. */
  const [count, setCount] = useState(0);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let gone = false;
    const off = () => stream?.getTracks().forEach((t) => t.stop());
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: "environment" } });
        if (gone || !video.current) return off();
        video.current.srcObject = stream;
        setState("on");
      } catch {
        setState("none");
      }
    };
    void start();
    return () => {
      gone = true;
      off();
    };
  }, []);

  useEffect(() => {
    if (!count) return;
    const timer = setTimeout(() => {
      if (count > 1) return setCount(count - 1);
      const el = video.current!;
      const canvas = document.createElement("canvas");
      canvas.width = el.videoWidth;
      canvas.height = el.videoHeight;
      canvas.getContext("2d")!.drawImage(el, 0, 0);
      canvas.toBlob((b) => b && take(b), "image/jpeg", 0.92);
    }, 900);
    return () => clearTimeout(timer);
  }, [count, take]);

  if (state === "none")
    return (
      <section className="make">
        <h2>I can’t find a camera</h2>
        <p>Open a photo of the drawing or the page instead.</p>
        <div className="row">
          <button className="main" onClick={open}>
            Open a picture
          </button>
          <button onClick={close}>Go back</button>
        </div>
      </section>
    );
  return (
    <section className="camera">
      <div>
        <h2>Hold it up</h2>
        <p>Fill the picture with the drawing or the page, in good light.</p>
        <p className="quiet">Only the picture you take is sent.</p>
        <div className="row">
          <button className="main" disabled={state !== "on" || count > 0} onClick={() => setCount(3)}>
            Take it
          </button>
          <button onClick={close}>Go back</button>
        </div>
      </div>
      <figure>
        {/* The picture is not mirrored, so a page can be read while it is held up. */}
        <video ref={video} autoPlay playsInline muted />
        {count > 0 && <strong key={count}>{count}</strong>}
      </figure>
    </section>
  );
}

const LINES = [
  { lang: "en", text: "This is my own voice, and I am happy to lend it to my stories. Come close. Once upon a time, beside a quiet river, something wonderful was about to happen." },
  { lang: "hi", text: "यह मेरी अपनी आवाज़ है। इसे मेरी कहानियों के लिए इस्तेमाल करने की मेरी इजाज़त है। पास आओ। एक बार, एक शांत नदी के किनारे, कुछ बहुत सुंदर होने वाला था।" },
];

/** A grown-up lends their voice by reading one line, in which they agree to it. */
export function Lend({ v, d }: { v: View; d: Director }) {
  const [hindi, setHindi] = useState(v.lang === "hi-IN");
  const line = LINES[hindi ? 1 : 0];
  const reading = v.lending === "recording";
  return (
    <section className="make lend" data-reading={reading ? "" : undefined}>
      <h2>Lend your voice</h2>
      <p>Read this line aloud, as you would to your child. Every story can then be told in your voice, even the ones you never recorded.</p>
      <blockquote lang={line.lang}>{line.text}</blockquote>
      {v.lending === "checking" ? (
        <p className="busy" role="status">
          Learning your voice
        </p>
      ) : (
        <Orb on={reading} start={() => void d.startSample()} stop={() => void d.endSample()} label="Read the line aloud">
          {reading ? "I am listening" : "Tap, and read the line"}
          <small>{reading ? "Tap when you reach the end" : "It takes about ten seconds"}</small>
        </Orb>
      )}
      <Notice v={v} />
      <p className="quiet">
        For grown-ups, and only for your own voice. The sample stays in this browser and goes to Sarvam only when a line is spoken. You can take it back at any time.{" "}
        <button type="button" onClick={() => setHindi(!hindi)} disabled={v.lending !== "no"}>
          {hindi ? "Read it in English" : "हिन्दी में पढ़ें"}
        </button>
      </p>
    </section>
  );
}
