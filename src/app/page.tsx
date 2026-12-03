import { Chat } from "@/components/Chat";

export default function Home() {
  return (
    <>
      <h1>Find free legal help in Brooklyn</h1>
      <p className="lede">
        Answer a few questions and get places to call, each with its source and the date it was last checked. We don&apos;t
        save your messages. You can also text us (number coming soon).
      </p>
      <Chat />
    </>
  );
}
