import type { Metadata } from "next";
import { Playground } from "@/components/playground/Playground";

export const metadata: Metadata = { title: "Playground", description: "Try speech-to-text models with your own API keys." };

export default function PlaygroundPage() { return <Playground />; }
