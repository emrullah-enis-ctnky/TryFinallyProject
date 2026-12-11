import { redirect } from "next/navigation";

// Eski adres: menüdeki "Lernpfad" bağlantısı eskiden buraya gidiyordu.
export default function OldLearnPathPage() {
  redirect("/learn");
}
