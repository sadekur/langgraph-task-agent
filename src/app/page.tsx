import { getStations } from "@/agent/stations";
import { Chat } from "@/components/Chat";

export default async function Home() {
  return <Chat stations={await getStations()} />;
}
