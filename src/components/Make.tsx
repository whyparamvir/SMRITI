"use client";

import { useEffect, useRef, useState } from "react";
import type { Director, View } from "@/engine/director";
import { PAGE_MAX, PAGE_MIN } from "@/lib/page-limits";
import { Orb } from "./Orb";

const ACCEPT = "image/*,.pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** A world of the reader's own: told aloud, typed, drawn, or taken from a book. */
export function Make({ v, d }: { v: View; d: Director }) {
  const [camera, setCamera] = useState(false);
  const [over, setOver] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const n = v.draft.trim().length;
  const busy = v.thinking || v.telling;
  const ready = n >= PAGE_MIN && !busy;

  if (camera)
    return (
      <Camera
        close={() => setCamera(false)}
        take={(photo) => {
          setCamera(false);
          void d.bring(photo);
        }}
      />
    );

  return (
    <form
      className="make"
      data-over={over ? "" : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) void d.makePage(true);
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
      <h2>Make your own world</h2>
      <div className="ways">
        <div className="tell">
          <Orb on={v.telling} disabled={v.thinking} start={() => void d.tellStory()} stop={() => void d.endStory()} label="Tell a story aloud" />
          <p>
            {v.telling ? "I’m writing it down. Tap when the story ends." : "Tell a story aloud"}
            <small>{v.telling ? "" : "in any Indian language, or English"}</small>
          </p>
        </div>
        <div className="bring">
          <button type="button" disabled={busy} onClick={() => setCamera(true)}>
            Hold a drawing or a page up to the camera
          </button>
          <button type="button" disabled={busy} onClick={() => file.current?.click()}>
            Open a picture, PDF or Word file
          </button>
          <input
            ref={file}
            type="file"
            hidden
            accept={ACCEPT}
            onChange={(e) => {
              const chosen = e.target.files?.[0];
              e.target.value = "";
              if (chosen) void d.bring(chosen);
            }}
          />
        </div>
      </div>
      <textarea
        aria-label="Your story or page"
        value={v.draft}
        readOnly={busy}
        maxLength={PAGE_MAX}
        onChange={(e) => d.write(e.target.value)}
        placeholder="Or write it here. A bedtime story, a page of the novel by your bed, the chapter you have an exam on."
      />
      {v.book > 0 && <StartAt pages={v.book} busy={v.thinking} read={(p) => void d.readFrom(p)} />}
      <p className="quiet" role="status">
        {v.notice ||
          (v.thinking
            ? "Looking closely"
            : n > 0 && n < PAGE_MIN && !v.telling
              ? "A little more, please. Three or four sentences make a good world."
              : v.told
                ? "Your own voice will tell this story. The recording stays in this browser."
                : "What you make is sent to Sarvam AI to be understood, and kept only in this browser.")}
      </p>
      <div className="row">
        <button className="main" disabled={!ready}>
          {v.thinking ? "Making it" : "Make it a world"}
        </button>
        <button type="button" onClick={d.closeMake}>
          Not now
        </button>
      </div>
    </form>
  );
}

function StartAt({ pages, busy, read }: { pages: number; busy: boolean; read: (page: number) => void }) {
  const [page, setPage] = useState("1");
  return (
    <p className="start">
      <label>
        This book has {pages} pages. Start at page{" "}
        <input type="number" min={1} max={pages} value={page} autoFocus onChange={(e) => setPage(e.target.value)} />
      </label>
      <button type="button" disabled={busy} onClick={() => read(Number(page))}>
        Read from here
      </button>
    </p>
  );
}

function Camera({ take, close }: { take: (photo: Blob) => void; close: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"opening" | "on" | "none">("opening");

  useEffect(() => {
    let stream: MediaStream | null = null;
    let gone = false;
    const off = () => stream?.getTracks().forEach((t) => t.stop());
    const open = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: "environment" } });
        if (gone || !video.current) return off();
        video.current.srcObject = stream;
        setState("on");
      } catch {
        setState("none");
      }
    };
    void open();
    return () => {
      gone = true;
      off();
    };
  }, []);

  const shoot = () => {
    const el = video.current!;
    const canvas = document.createElement("canvas");
    canvas.width = el.videoWidth;
    canvas.height = el.videoHeight;
    canvas.getContext("2d")!.drawImage(el, 0, 0);
    canvas.toBlob((b) => b && take(b), "image/jpeg", 0.92);
  };

  return (
    <section className="make camera">
      <h2>Hold it up</h2>
      {state === "none" ? (
        <p role="alert">I can’t reach a camera. Go back and open a picture instead.</p>
      ) : (
        // The picture is not mirrored, so a page can be read while it is held up.
        <video ref={video} autoPlay playsInline muted />
      )}
      <p className="quiet">Fill the picture with the drawing or the page, in good light. Only the picture you take is sent.</p>
      <div className="row">
        <button className="main" disabled={state !== "on"} onClick={shoot}>
          Take it
        </button>
        <button onClick={close}>Go back</button>
      </div>
    </section>
  );
}

const LINES = [
  { lang: "en", text: "This is my own voice, and I am happy to lend it to my stories. Come close, because once upon a time, beside a quiet river, something wonderful was about to happen." },
  { lang: "hi", text: "यह मेरी अपनी आवाज़ है। इसे मेरी कहानियों के लिए इस्तेमाल करने की मेरी इजाज़त है। पास आओ, क्योंकि एक बार, एक शांत नदी के किनारे, कुछ बहुत सुंदर होने वाला था।" },
];

/** A grown-up lends their voice by reading one line, in which they agree to it. */
export function Lend({ v, d }: { v: View; d: Director }) {
  const [hindi, setHindi] = useState(v.lang === "hi-IN");
  const line = LINES[hindi ? 1 : 0];
  return (
    <section className="make lend">
      <h2>Lend your voice</h2>
      <p>Read this line aloud, as you would to your child. Every story can then be told in your voice, even the ones you never recorded.</p>
      <blockquote lang={line.lang}>{line.text}</blockquote>
      <div className="tell">
        <Orb on={v.lending === "recording"} disabled={v.lending === "checking"} start={() => void d.startSample()} stop={() => void d.endSample()} label="Read the line aloud" />
        <p>
          {v.lending === "recording" ? "Listening. Tap when you reach the end." : v.lending === "checking" ? "Learning your voice" : "Tap, and read the line"}
          <small>
            <button type="button" onClick={() => setHindi(!hindi)} disabled={v.lending !== "no"}>
              {hindi ? "Read it in English" : "हिन्दी में पढ़ें"}
            </button>
          </small>
        </p>
      </div>
      <p className="quiet" role="status">
        {v.notice || "For grown-ups, and only for your own voice. The sample stays in this browser and goes to Sarvam only when a line is spoken. You can take it back at any time."}
      </p>
      <div className="row">
        <button onClick={d.closeLend}>Not now</button>
      </div>
    </section>
  );
}
