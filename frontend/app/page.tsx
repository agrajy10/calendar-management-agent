import { CalendarChat } from "@/components/chat/calendar-chat";

export default function Home() {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) {
    throw new Error("API_URL is not configured.");
  }

  return <CalendarChat api={`${apiUrl}/conversation`} />;
}
