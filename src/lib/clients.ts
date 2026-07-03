import cno from "@/assets/clients/cno-apex-fashion.jpg.asset.json";
import rccg from "@/assets/clients/rccg.png.asset.json";

export type Client = { name: string; logo: string };

export const CLIENTS: Client[] = [
  { name: "CNO Apex Fashion", logo: cno.url },
  { name: "The Redeemed Christian Church of God", logo: rccg.url },
];
