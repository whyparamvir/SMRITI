import { Smriti } from "@/components/Smriti";
import { canTalk } from "@/lib/talk";
import { paintFonts } from "./fonts";

export default function Page() {
  return <Smriti fonts={paintFonts} canTalk={canTalk()} />;
}
